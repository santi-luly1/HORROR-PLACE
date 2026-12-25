import { Component, BaseComponent } from "@flamework/components";
import { OnStart } from "@flamework/core";
import { Trove } from "@rbxts/trove";
import { info, debug, warn } from "@rbxts/logger";

import SpecialMapBehavior from "server/services/VotingService/SpecialMapBehavior";
import type { BehaviorModule } from "server/services/VotingService/types";

@Component({
	tag: "Map",
})
export default class MapComponent extends BaseComponent<{}, Model> implements OnStart {
	private trove = new Trove();
	private behavior?: BehaviorModule;
	private loaded = false;

	public onStart(): void {
		this.trove.attachToInstance(this.instance);

		this.behavior = SpecialMapBehavior.Get(this.instance.Name);

		this.behavior.OnMapLoaded(this.instance, this.trove);

		this.loaded = true;
		info(`[${script.Name}] Map ${this.instance.Name} loaded`);
	}

	public GetMap(): Model {
		return this.instance;
	}

	public GetName(): string {
		return this.instance.Name;
	}

	public IsLoaded(): boolean {
		return this.loaded;
	}

	public GetBehavior(): BehaviorModule | undefined {
		return this.behavior;
	}

	public GetSpawns(): SpawnLocation[] {
		const folder = this.instance.FindFirstChild("spawns");
		if (!folder) return [];

		return folder.GetChildren().filter((child): child is SpawnLocation => child.IsA("SpawnLocation"));
	}

	public GetSpawnCFrame(index: number): CFrame | undefined {
		const spawn = this.instance.FindFirstChild("spawns")?.FindFirstChild(tostring(index));

		if (!spawn || !spawn.IsA("BasePart")) {
			warn(`[${script.Name}] Spawn ${index} not found on map ${this.instance.Name}`);
			return undefined;
		}

		return spawn.CFrame.mul(new CFrame(0, 10, 0));
	}

	public GetRandomSpawnCFrame(): CFrame {
		const spawns = this.GetSpawns();

		assert(spawns.size() > 0, "No map spawn points found.");

		const spawn = spawns[math.random(0, spawns.size() - 1)];
		debug(`[${script.Name}] Selected random spawn ${spawn.Name} on map ${this.instance.Name}`);

		return spawn.CFrame.mul(new CFrame(0, 10, 0));
	}

	public Destroy(): void {
		this.trove.clean();
		info(`[${script.Name}] Map ${this.instance.Name} destroyed`);
	}
}
