/*
[=[
	@class KillerService
    @author santi-luly1
    @description Main API for killer(s) management
]=]
*/

/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
// Roblox services
import { ServerStorage, Workspace } from "@rbxts/services";

// Packages
import { Service, OnInit, OnStart } from "@flamework/core";
import { Components } from "@flamework/components";
import { Trove } from "@rbxts/trove";
import { debug, info, warn } from "@rbxts/logger";
import { t } from "@rbxts/t";
import Promise from "@rbxts-js/roblox-lua-promise";
import Signal from "@rbxts/signal";

// Types

// Networking
import Networking from "shared/networking/KillerServiceNetwork";

// Local utilities

// Services

// Components
import { KillerComponent } from "server/components/KillerComponent";

/*
--------------------------------------------------------------------
--- Module
--------------------------------------------------------------------
*/
@Service()
export default class KillerService implements OnInit, OnStart {
	/*
	--------------------------------------------------------------------
	--- Variables
	--------------------------------------------------------------------
	*/
	private killers: KillerComponent[] = [];
	private spawningNames = new Set<string>();
	private killerTroves = new Set<Trove>();
	private nextKillerId = 1;

	public KillerSpawned = new Signal<(killer: KillerComponent) => void>();
	public KillerCleared = new Signal<(killerName: string) => void>();

	private trove = new Trove();

	private KillersFolder = ServerStorage.WaitForChild("Killers", 5) as Folder;
	private KillerTemplates = this.KillersFolder.GetChildren() as Model[];

	private NAMES: string[] = ["*", "**"];
	private spawnCheck = t.strictArray(t.string, t.number);

	/*
	--------------------------------------------------------------------
	--- Constructor
	--------------------------------------------------------------------
	*/
	public constructor(private readonly components: Components) {}

	/*
	--------------------------------------------------------------------
	--- Init / Start
	--------------------------------------------------------------------
	*/
	public onInit() {}

	public onStart() {
		for (const template of this.KillerTemplates) this.NAMES.push(template.Name);

		Networking.Server.Get("GetKillersName").SetCallback((_, includeSpecial) => this.GetKillersName(includeSpecial));
	}

	/*
	--------------------------------------------------------------------
	--- Helpers
	--------------------------------------------------------------------
	*/
	private getSpawnsFolder(): Folder {
		// TODO: "Map" is a hardcodded name.
		const spawns = Workspace.FindFirstChild("Map")?.FindFirstChild("spawns");
		if (!spawns) throw "Spawns folder not found in Workspace.Map";

		return spawns as Folder;
	}

	private getSpawnCFrame(index: number): CFrame | undefined {
		const spawn = this.getSpawnsFolder().FindFirstChild(tostring(index)) as SpawnLocation | undefined;
		if (!spawn) return undefined;

		return spawn.CFrame.mul(new CFrame(0, 10, 0));
	}

	/*
	--------------------------------------------------------------------
	--- Private Methods
	--------------------------------------------------------------------
	*/
	private spawn(name: string, spawnIndex: number): Promise<KillerComponent> {
		return new Promise((resolve, reject, onCancel) => {
			debug(`[${script.Name}] spawn() requested: name=${name}, spawnIndex=${spawnIndex}`);

			if (!this.spawnCheck([name, spawnIndex])) {
				warn(`[${script.Name}] spawn() rejected: bad argument(s)`);
				return reject(`[${script.Name}] bad argument(s)`);
			}
			if (!this.IsValidName(name)) {
				warn(`[${script.Name}] spawn() rejected: invalid name "${name}"`);
				return reject(`Name '${name}' is invalid`);
			}
			if (this.spawningNames.has(name)) {
				warn(`[${script.Name}] spawn() rejected: killer '${name}' already in progress`);
				return reject(`Killer '${name}' spawn already in progress`);
			}

			this.spawningNames.add(name);

			const releaseSpawnLock = () => this.spawningNames.delete(name);
			spawnIndex = spawnIndex > 0 ? spawnIndex : this.GetRandomSpawnIndex();

			const killerTrove = new Trove();

			if (
				onCancel(() => {
					releaseSpawnLock();
					killerTrove.clean();
					info(`[${script.Name}] spawn() cancelled: name=${name}, spawnIndex=${spawnIndex}`);
				})
			)
				return;

			try {
				const template = this.KillersFolder.FindFirstChild(name) as Model | undefined;
				if (!template) {
					warn(`[${script.Name}] spawn() failed: template not found for "${name}"`);
					return reject("Killer not found");
				}

				const spawnCFrame = this.getSpawnCFrame(spawnIndex);
				if (!spawnCFrame) {
					warn(`[${script.Name}] spawn() failed: spawn point ${spawnIndex} not found`);
					return reject(`Spawn point ${spawnIndex} not found`);
				}

				const clone = template.Clone();
				clone.Parent = Workspace;

				const killer = this.components.addComponent<KillerComponent>(clone);

				// chain troves
				killerTrove.add(killer.trove);
				killerTrove.add(() => this.components.removeComponent<KillerComponent>(clone));
				// if it gets killed, killerTrove wouldn't know
				killer.trove.add(killerTrove);

				this.trove.add(killerTrove);
				this.killerTroves.add(killerTrove);

				killerTrove.add(() => {
					const idx = this.killers.indexOf(killer);
					if (idx !== -1) {
						this.killers.remove(idx);
						this.KillerCleared.Fire(killer.name);
						debug(`[${script.Name}] killer cleared: ${killer.name} (id=${killer.id})`);
					}
					this.killerTroves.delete(killerTrove);
				});

				killer.Init(this.nextKillerId);
				this.nextKillerId += 1;

				killer.TeleportTo(spawnCFrame);

				killer.behavior.Setup();

				this.killers.push(killer);

				this.KillerSpawned.Fire(killer);

				info(`[${script.Name}] killer spawned: ${killer.name} (id=${killer.id}, spawnIndex=${spawnIndex})`);

				return resolve(killer);
			} catch (e) {
				killerTrove.clean();
				throw e;
			} finally {
				releaseSpawnLock();
			}
		});
	}

	/*
	--------------------------------------------------------------------
	--- Public API
	--------------------------------------------------------------------
	*/
	public GetRandomSpawnIndex(): number {
		const indices: number[] = [];
		for (const child of this.getSpawnsFolder().GetChildren()) {
			const n = tonumber(child.Name);
			if (n !== undefined) indices.push(n);
		}

		if (indices.size() === 0) throw "No numbered spawn points found";

		const idx = indices[math.random(0, indices.size() - 1)];
		debug(`[${script.Name}] GetRandomSpawnIndex -> ${idx}`);
		return idx;
	}

	public GetKillersName(includeSpecial?: boolean): string[] {
		const names = [...this.NAMES];

		if (includeSpecial) return names;

		return names.filter((v) => this.IsValidName(v, false));
	}

	public GetKillerInRound(name: string): KillerComponent[] {
		const killers: KillerComponent[] = [];
		for (const k of this.killers) {
			if (k.name === name) killers.push(k);
		}
		debug(`[${script.Name}] GetKillerInRound: ${name} -> ${killers.size()} killer(s)`);
		return killers;
	}

	public IsValidName(name: string, includeSpecial?: boolean): boolean {
		if (includeSpecial)
			return (
				this.NAMES.find((value) => {
					return value === name;
				}) !== undefined
			);

		return this.NAMES.find((value) => value === name) !== undefined && name !== "*" && name !== "**";
	}

	public GetCurrentKillers(): KillerComponent[] {
		return [...this.killers];
	}

	public Clear() {
		info(`[${script.Name}] Clear() called. Current killers: ${this.killers.size()}`);

		const troves = [...this.killerTroves];
		for (const killerTrove of troves) killerTrove.clean();
		this.killerTroves.clear();

		this.trove.clean();
		this.killers.clear();
	}

	public async SpawnKiller(name: string, spawnIndex: number): Promise<KillerComponent> {
		debug(`[${script.Name}] SpawnKiller() name=${name}, spawnIndex=${spawnIndex}`);

		// what if just return this.SpawnAll?
		if (name === "*") error("Bulk spawn not allowed from this API.");
		else if (name === "**") {
			const pick = this.KillerTemplates[math.random(0, this.KillerTemplates.size() - 1)];
			info(`[${script.Name}] SpawnKiller() special '**' picked: ${pick.Name}`);
			return this.spawn(pick.Name, spawnIndex);
		} else return this.spawn(name, spawnIndex);
	}

	public async SpawnKillers(names: string[], spawnIndex: number): Promise<KillerComponent[]> {
		const killers: KillerComponent[] = [];
		const errors: string[] = [];

		for (const name of names) {
			try {
				const k = await this.SpawnKiller(name, spawnIndex);
				killers.push(k);
			} catch (e) {
				errors.push(tostring(e));
				warn(`[${script.Name}] SpawnKillers() failed for "${name}": ${tostring(e)}`);
			}
		}

		if (killers.size() > 0) return killers;
		throw `All ${errors.size()} killer spawns failed: ${errors.join(", ")}`;
	}

	public async SpawnAll(spawnIndex: number): Promise<KillerComponent[]> {
		debug(`[${script.Name}] SpawnAll() spawnIndex=${spawnIndex}`);

		return this.SpawnKillers(this.GetKillersName(false), spawnIndex);
	}
}
