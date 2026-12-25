/*
[=[
    @class VotingService
    @author santi-luly1
    @description Server-side map voting manager
]=]
*/

/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
// Roblox services
import { Players, ServerStorage, Workspace, CollectionService } from "@rbxts/services";

// Packages
import { Service, OnInit, OnStart } from "@flamework/core";
import { Trove } from "@rbxts/trove";
import { debug, info, warn } from "@rbxts/logger";
import Promise from "@rbxts-js/roblox-lua-promise";
import Signal from "@rbxts/signal";
import { t } from "@rbxts/t";

// Types
import RoundService from "server/services/RoundService";
import * as Types from "server/services/VotingService/types";

// Networking
import VotingServiceNetwork from "shared/networking/VotingServiceNetwork";

// Local utilities

// Services

/*
--------------------------------------------------------------------
--- Module
--------------------------------------------------------------------
*/

@Service()
export default class VotingServiceClass implements OnInit, OnStart {
	/*
		state
	*/
	private isVoting = false;
	private votes = new Map<number, string>();
	private mapOptions: Types.MapData[] = [];
	private winningMap = "N/A";

	/*
		runtime fields
	*/
	public VotingStarted = new Signal<(mapOptions: Types.MapData[]) => void>();
	public VotingEnded = new Signal<(winner: string, voteCount: Map<string, number>) => void>();
	public VoteCast = new Signal<(player: Player, mapName: string, previousVote: string | undefined) => void>();
	declare private countdownThread: thread;

	private trove = new Trove();
	private currentMapTrove?: Trove;

	/*
	--------------------------------------------------------------------
	--- Constructor
	--------------------------------------------------------------------
	*/
	constructor(private readonly RoundService: RoundService) {}

	/*
	--------------------------------------------------------------------
	--- Variables
	--------------------------------------------------------------------
	*/
	private MapsFolder = ServerStorage.WaitForChild("Maps");
	private readonly VOTING_DURATION = RoundService.INTERMISSION_TIMEOUT;
	private readonly DEFAULT_VOTING_COUNT = 3; // ammount of maps that appear as options

	private voteCheck = t.strictArray(t.instanceOf("Player"), t.string);

	/*
	--------------------------------------------------------------------
	--- Helpers
	--------------------------------------------------------------------
	*/
	private getMapData(mapName: string): Types.MapData | undefined {
		const map = this.MapsFolder.FindFirstChild(mapName);
		if (!map) return undefined;

		const thumb = map.GetAttribute("thumbnail_id") as number | undefined;
		return {
			Name: map.Name,
			Thumbnail: `rbxassetid://${thumb ?? 13239978947}`,
		};
	}

	private getRandomMaps(count: number): string[] {
		const allMaps = this.MapsFolder.GetChildren();
		const selected: string[] = [];
		const used: boolean[] = [];

		if (allMaps.size() === 0) return selected;

		// clamp count to available maps (avoids crash)
		const maxCount = math.clamp(count, 1, allMaps.size());

		while (selected.size() < maxCount) {
			const index = math.random(0, allMaps.size() - 1);
			if (!used[index]) {
				used[index] = true;
				selected.push(allMaps[index].Name);
			}
		}

		return selected;
	}

	private countVotes(): Map<string, number> {
		const counts = new Map<string, number>();
		for (const [, mapName] of this.votes) {
			counts.set(mapName, (counts.get(mapName) ?? 0) + 1);
		}
		return counts;
	}

	/*
	--------------------------------------------------------------------
	--- Init / Start
	--------------------------------------------------------------------
	*/

	public onInit() {
		VotingServiceNetwork.Server.Get("CastVote").Connect((player: Player, mapName: string) => {
			debug(`[${script.Name}] CastVote request: ${player.Name} -> ${mapName}`);
			return this.CastVote(player, mapName);
		});

		VotingServiceNetwork.Server.Get("GetMapOptions").SetCallback(() => this.GetMapOptions());
	}

	public onStart() {
		this.RoundService.RoundEnded.Connect((skipped) => {
			if (skipped) return;

			info(`[${script.Name}] RoundEnded -> starting voting (${this.VOTING_DURATION}s)`);
			this.StartVoting()
				.andThen((winningMap) => {
					debug(`[${script.Name}] Voting resolved. Winner: ${winningMap}`);

					// TODO: do not hard-code the map's name to "Map"
					this.currentMapTrove?.clean();

					const existing = Workspace.FindFirstChild("Map");
					if (existing && existing.IsA("Model")) existing.Destroy();

					const mapTemplate = this.MapsFolder.FindFirstChild(winningMap);
					if (!mapTemplate || !mapTemplate.IsA("Model")) {
						warn(`[${script.Name}] Winning map "${winningMap}" not found or not a Model.`);
						return;
					}

					const newMapClone = mapTemplate.Clone() as Model;
					newMapClone.Name = "Map";

					const mapTrove = new Trove();
					this.currentMapTrove = mapTrove;

					mapTrove.add(newMapClone);
					this.trove.add(mapTrove);

					newMapClone.Parent = Workspace;

					CollectionService.AddTag(newMapClone, "Map");

					for (const player of Players.GetPlayers()) {
						task.spawn(() => player.LoadCharacterAsync());
					}

					// TODO: add an intermission time between map changes, maybe 15s?

					// this.RoundService.Stop("**", true).catch(warn);
				})
				.catch(warn);
		});
	}

	public onDestroy() {
		this.trove.clean();
		this.currentMapTrove = undefined;
	}

	/*
	--------------------------------------------------------------------
	--- Public API
	--------------------------------------------------------------------
	*/
	public async StartVoting(mapNames?: string[]): Promise<string> {
		debug(`[${script.Name}] StartVoting called${mapNames ? " (custom options)" : ""}`);

		return new Promise((resolve, reject, onCancel) => {
			if (this.isVoting) {
				warn(`[${script.Name}] StartVoting rejected: voting already in progress`);
				return reject("Voting already in progress");
			}

			this.isVoting = true;
			this.votes.clear();
			this.winningMap = "N/A";

			const options = mapNames ?? this.getRandomMaps(this.DEFAULT_VOTING_COUNT);
			this.mapOptions = [];

			for (const name of options) {
				const data = this.getMapData(name);
				if (data) this.mapOptions.push(data);
			}

			if (this.mapOptions.size() === 0) {
				// just in case.
				this.isVoting = false;
				warn(`[${script.Name}] StartVoting rejected: no valid maps to vote on`);
				return reject("No valid maps to vote on");
			}

			debug(`[${script.Name}] Voting started with options: ${this.mapOptions.map((m) => m.Name).join(", ")}`);

			VotingServiceNetwork.Server.Get("VotingStarted").SendToAllPlayers(this.mapOptions, this.VOTING_DURATION);
			this.VotingStarted.Fire(this.mapOptions);

			const startTime = tick();
			this.countdownThread = task.spawn(() => {
				while (this.isVoting && tick() - startTime < this.VOTING_DURATION) task.wait(0.1);

				// if voting was ended early by EndVoting, isVoting is already false and the winner is set
				if (this.isVoting) this.EndVoting();

				debug(`[${script.Name}] Countdown finished. Winner: ${this.winningMap}`);
				resolve(this.winningMap);
			});

			onCancel(() => {
				info(`[${script.Name}] Voting cancelled`);
				this.isVoting = false;
				task.cancel(this.countdownThread);
				return reject("Voting cancelled");
			});
		}) as Promise<string>;
	}

	public EndVoting(): string {
		debug(`[${script.Name}] EndVoting called`);

		if (!this.isVoting) return this.winningMap;

		this.isVoting = false;

		const voteCounts = this.countVotes();

		let maxVotes = 0;
		let winner = this.mapOptions[0] ? this.mapOptions[0].Name : "N/A";
		const ties: string[] = [];

		for (const [mapName, votes] of voteCounts) {
			if (votes > maxVotes) {
				maxVotes = votes;
				winner = mapName;
				ties.clear();
				ties.push(mapName);
			} else if (votes === maxVotes) ties.push(mapName);
		}

		if (ties.size() > 1) {
			const idx = math.random(0, ties.size() - 1);
			winner = ties[idx];
			debug(`[${script.Name}] EndVoting tie resolved -> ${winner}`);
		}

		this.winningMap = winner;

		VotingServiceNetwork.Server.Get("VotingEnded").SendToAllPlayers(winner);
		this.VotingEnded.Fire(winner, voteCounts);

		info(`[${script.Name}] Voting ended. Winner: ${winner} (maxVotes=${maxVotes})`);
		return winner;
	}

	public CastVote(player: Player, mapName: string): boolean {
		debug(`[${script.Name}] CastVote: ${player.Name} -> ${mapName}`);

		if (!this.isVoting) {
			debug(`[${script.Name}] CastVote ignored: not voting`);
			return false;
		}

		if (!this.voteCheck([player, mapName])) {
			warn(`[${script.Name}] CastVote rejected: malformed arguments from ${player.Name}`);
			return false;
		}

		let validOption = false;
		for (const option of this.mapOptions) {
			if (option.Name === mapName) {
				validOption = true;
				break;
			}
		}

		if (!validOption) {
			warn(`[${script.Name}] CastVote rejected: invalid option "${mapName}" from ${player.Name}`);
			return false;
		}

		const previousVote = this.votes.get(player.UserId);
		this.votes.set(player.UserId, mapName);

		VotingServiceNetwork.Server.Get("VoteUpdated").SendToPlayer(player, mapName, this.GetVotes());
		this.VoteCast.Fire(player, mapName, previousVote);

		return true;
	}

	public GetMapOptions(): Types.MapData[] {
		debug(`[${script.Name}] GetMapOptions called (count=${this.mapOptions.size()})`);
		return this.mapOptions;
	}

	public GetWinningMap(): string {
		return this.winningMap;
	}

	public IsVoting(): boolean {
		return this.isVoting;
	}

	public GetVotes(): Map<string, number> {
		return this.countVotes();
	}
}
