import { Component, BaseComponent } from "@flamework/components";
import SpecialItemBehavior from "server/services/ItemService/SpecialItemBehavior";
import { info, debug, warn } from "@rbxts/logger";

import type { BehaviorModule } from "server/services/ItemService/types";

@Component()
export class ItemComponent extends BaseComponent<{}, Tool> {
	private behavior?: BehaviorModule;

	public Init(): boolean {
		if (this.behavior) return false;

		const tool = this.instance;
		const Behavior = SpecialItemBehavior.Get(tool.Name);

		const [ok, result] = xpcall(
			() => new Behavior!(tool),
			(e) => warn(`[${script.Name}] ${tool.Name}'s behavior has encountered a warning:\n${e}`),
		);

		if (!ok || result === undefined) return false;

		const [setupOk] = xpcall(
			() => result.Setup(),
			(e) => warn(`[${script.Name}] ${tool.Name}'s behavior failed during Setup:\n${e}`),
		);

		if (!setupOk) {
			result.Destroy();
			return false;
		}

		this.behavior = result;
		info(`[${script.Name}] ${tool.Name} initialized`);
		return true;
	}

	public override destroy() {
		if (this.behavior) {
			this.behavior.Destroy();
			this.behavior = undefined;
			debug(`[${script.Name}] ${this.instance.Name} behavior destroyed`);
		}

		super.destroy();
	}
}
