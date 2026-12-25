/*
[=[
	@class PlayerDataService
    @author santi-luly1
	@description Main API for player data
]=]
*/

/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
// Roblox services
import { Players, RunService } from "@rbxts/services";

// Packages
import { Service, OnInit, OnStart } from "@flamework/core";
import { Trove } from "@rbxts/trove";
import { debug, info, warn } from "@rbxts/logger";
import ProfileStore from "@rbxts/profile-store";
import Promise from "@rbxts-js/roblox-lua-promise";
import Signal from "@rbxts/signal";
import { t } from "@rbxts/t";

// Types
import * as Types from "server/services/PlayerDataService/types";

// Networking
import Networking from "shared/networking/PlayerDataNetwork";

// Local utilities

// Services

/*
--------------------------------------------------------------------
--- Module
--------------------------------------------------------------------
*/

@Service()
export default class PlayerDataService implements OnInit, OnStart {
	/*
		runtime fields
	*/
	private profiles = new Map<Player, Types.PlayerProfile>();
	private troves = new Map<Player, Trove>();
	private signals = new Map<Player, Record<Types.ValidStats, Signal<(newValue: number) => void>>>();
	private loadingPromises = new Map<Player, Promise<Types.PlayerProfile>>();

	/*
	--------------------------------------------------------------------
	--- Variables
	--------------------------------------------------------------------
	*/
	public readonly ProfileLoaded = new Signal<Types.ProfileStateChangedSignal, false>();
	public readonly ProfileReleased = new Signal<Types.ProfileStateChangedSignal, false>();
	private readonly DATASTORE_KEY = RunService.IsStudio() ? "Studio" : "Live";
	private readonly MAX_RETRIES = 5;
	private readonly YIELD_PER_RETRY = 2; // seconds
	private readonly PROFILE_VERSION = 1; // bump when template changes
	private readonly STATS: Record<Types.ValidStats, Types.Stat> = {
		Survivals: { default: 0, leaderstat: true, remote: "SurvivalsChanged" },
		Points: { default: 0, leaderstat: true, remote: "PointsChanged" },
	};
	private readonly STAT_NAMES: Types.ValidStats[] = (() => {
		const names: Types.ValidStats[] = [];
		for (const [name] of pairs(this.STATS)) names.push(name);
		return names;
	})();

	private readonly TEMPLATE = (() => {
		const data = { Version: this.PROFILE_VERSION } as Types.PlayerData;
		for (const stat of this.STAT_NAMES) data[stat] = this.STATS[stat].default;
		return data;
	})();

	private playerCheck = t.instanceOf("Player");

	declare private store: ProfileStore.Store<Types.PlayerData>;

	public constructor() {}

	public onInit() {
		this.store = ProfileStore.New(this.DATASTORE_KEY, this.TEMPLATE);

		Players.PlayerRemoving.Connect((player) => {
			debug(`[${script.Name}] PlayerRemoving: ${player.Name}`);
			this.release(player);
		});

		info(`[${script.Name}] Initialized (datastore: ${this.DATASTORE_KEY})`);
	}

	public onStart() {
		const createProfileForPlayer = async (player: Player) => {
			try {
				debug(`[${script.Name}] PlayerAdded: ${player.Name} -> loading profile`);
				await this.load(player);
				info(`[${script.Name}] loaded ${player.Name}'s profile`);
			} catch (e) {
				warn(`[${script.Name}] failed loading profile for ${player.Name}: ${e}`);
			}
		};

		Players.PlayerAdded.Connect(createProfileForPlayer);

		for (const player of Players.GetPlayers()) {
			task.spawn(() => createProfileForPlayer(player));
		}
	}

	private async load(player: Player): Promise<Types.PlayerProfile> {
		if (this.loadingPromises.has(player)) {
			debug(`[${script.Name}] load() dedup hit for ${player.Name}`);
			return this.loadingPromises.get(player)!;
		}

		const promise = (async (): Promise<Types.PlayerProfile> => {
			assert(this.playerCheck(player));

			let profile: Types.PlayerProfile | undefined;

			for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
				profile = this.store.StartSessionAsync(`P_${player.UserId}`, {
					Cancel: () => player.Parent !== Players,
				});

				if (profile) break;

				debug(`[${script.Name}] load retry ${attempt}/${this.MAX_RETRIES} for ${player.Name} (not ready)`);
				task.wait(this.YIELD_PER_RETRY * 2 ** (attempt - 1));
			}

			if (!profile) {
				warn(`[${script.Name}] could not load profile for ${player.Name} after ${this.MAX_RETRIES} tries`);
				throw `[${script.Name}] could not load profile for ${player.Name} after ${this.MAX_RETRIES} tries`;
			}

			if (!profile.Data || !typeIs(profile.Data, "table")) {
				warn(`[${script.Name}] invalid profile data for ${player.Name}`);
				profile.EndSession();
				throw `[${script.Name}] invalid profile data for ${player.Name}`;
			}

			profile.AddUserId(player.UserId);
			profile.Reconcile();

			if (profile.Data.Version !== this.PROFILE_VERSION) {
				info(
					`[${script.Name}] profile version mismatch for ${player.Name}: was ${profile.Data.Version}, now ${this.PROFILE_VERSION}`,
				);
				profile.Data.Version = this.PROFILE_VERSION;
			}

			this.profiles.set(player, profile);

			const trove = new Trove();
			this.troves.set(player, trove);

			const plrSignals = {} as Record<Types.ValidStats, Signal<(newValue: number) => void>>;
			for (const stat of this.STAT_NAMES) {
				plrSignals[stat] = new Signal();
				trove.add(plrSignals[stat]);
			}
			this.signals.set(player, plrSignals);

			// leaderstats
			const ls = new Instance("Folder", player);
			ls.Name = "leaderstats";
			trove.add(ls);

			for (const stat of this.STAT_NAMES) {
				const def = this.STATS[stat];

				let leaderVal: IntValue | undefined;
				if (def.leaderstat) {
					leaderVal = new Instance("IntValue", ls);
					leaderVal.Name = stat;
					leaderVal.Value = profile.Data[stat];
					trove.add(leaderVal);
				}

				trove.add(
					plrSignals[stat].Connect((newVal) => {
						if (leaderVal) leaderVal.Value = newVal;
						Networking.Server.Get(def.remote).SendToPlayer(player, newVal);
					}),
				);
			}

			this.ProfileLoaded.Fire(player, profile);

			debug(`[${script.Name}] load() resolved for ${player.Name}`);
			return profile;
		})();

		this.loadingPromises.set(player, promise);
		promise.finally(() => {
			this.loadingPromises.delete(player);
			debug(`[${script.Name}] load() finalized for ${player.Name}`);
		});

		return promise;
	}

	private async release(player: Player): Promise<void> {
		assert(this.playerCheck(player));
		debug(`[${script.Name}] release() called for ${player.Name}`);

		// ???
		const loading = this.loadingPromises.get(player);
		if (loading) await loading;

		const trove = this.troves.get(player);
		if (trove) trove.destroy();
		this.troves.delete(player);
		this.signals.delete(player);

		const profile = this.profiles.get(player);
		if (profile) {
			info(`[${script.Name}] releasing profile for ${player.Name}`);
			profile.EndSession();
			this.ProfileReleased.Fire(player, profile);
		}
		this.profiles.delete(player);
	}

	private getLoaded(player: Player, caller: string) {
		assert(this.playerCheck(player));

		const profile = this.profiles.get(player);
		if (!profile) {
			warn(`[${script.Name}] ${caller}: profile not loaded for ${player.Name}`);
			throw `[${script.Name}] profile not loaded for ${player.Name}`;
		}

		const sigs = this.signals.get(player);
		if (sigs === undefined) {
			warn(`[${script.Name}] ${caller}: signals not initialized for ${player.Name}`);
			throw `[${script.Name}] signals not initialized for ${player.Name}`;
		}

		return { profile, sigs };
	}

	private assertStat(statName: Types.ValidStats): void {
		assert(
			typeIs(statName, "string") && this.STATS[statName] !== undefined,
			`[${script.Name}] unknown stat: ${statName}`,
		);
	}

	public GetPlayerData(player: Player): Types.PlayerData {
		const { profile } = this.getLoaded(player, "GetPlayerData");

		debug(`[${script.Name}] GetPlayerData ok for ${player.Name}`);
		return { ...profile.Data };
	}

	public SetPlayerStat(player: Player, statName: Types.ValidStats, value: number): boolean {
		assert(t.number(value));
		this.assertStat(statName);
		const { profile, sigs } = this.getLoaded(player, "SetPlayerStat");

		if (profile.Data[statName] === value) {
			debug(`[${script.Name}] SetPlayerStat same value for ${player.Name}.${statName}`);
			return true;
		}

		debug(`[${script.Name}] SetPlayerStat ${player.Name}.${statName}=${value}`);
		profile.Data[statName] = value;
		sigs[statName].Fire(value);

		return true;
	}

	public UpdatePlayerStat(player: Player, statName: Types.ValidStats, delta: number): number {
		assert(t.number(delta));
		this.assertStat(statName);
		const { profile } = this.getLoaded(player, "UpdatePlayerStat");

		const newValue = profile.Data[statName] + delta;
		debug(`[${script.Name}] UpdatePlayerStat ${player.Name}.${statName} + (${delta}) => ${newValue}`);
		this.SetPlayerStat(player, statName, newValue);

		return newValue;
	}

	public ObserveStat(
		player: Player,
		statName: Types.ValidStats,
		callback: (newValue: number) => void,
	): RBXScriptConnection {
		this.assertStat(statName);
		const { sigs } = this.getLoaded(player, "ObserveStat");

		debug(`[${script.Name}] ObserveStat ${statName} connected for ${player.Name}`);
		return sigs[statName].Connect(callback);
	}

	public ObserveSurvivals(player: Player, callback: (newValue: number) => void): RBXScriptConnection {
		return this.ObserveStat(player, "Survivals", callback);
	}

	public ObservePoints(player: Player, callback: (newValue: number) => void): RBXScriptConnection {
		return this.ObserveStat(player, "Points", callback);
	}

	public ClearPlayerData(player: Player): boolean {
		if (!RunService.IsStudio()) {
			warn(`[${script.Name}] ClearPlayerData called outside Studio`);
			throw `[${script.Name}] ClearPlayerData can only be used in Studio`;
		}

		assert(this.playerCheck(player));
		info(`[${script.Name}] ClearPlayerData: resetting stats for ${player.Name}`);

		for (const stat of this.STAT_NAMES) this.SetPlayerStat(player, stat, this.STATS[stat].default);

		return true;
	}
}
