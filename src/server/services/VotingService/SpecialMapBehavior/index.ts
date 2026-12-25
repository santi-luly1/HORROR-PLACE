/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
import type { BehaviorConstructor, BehaviorModule } from "server/services/VotingService/types";
import { Default } from "./Default";

/*
--------------------------------------------------------------------
--- Registry
--------------------------------------------------------------------
*/
const behaviors = new Map<string, BehaviorModule>();

function instantiate(child: ModuleScript): BehaviorModule | undefined {
	const [requireOk, mod] = pcall(() => require(child) as Record<string, BehaviorConstructor | undefined>);
	if (!requireOk) {
		warn(`Failed to require behavior "${child.Name}": ${mod}`);
		return undefined;
	}

	const ctor = mod[child.Name];
	if (ctor === undefined) {
		warn(`Behavior "${child.Name}" has no export named "${child.Name}"`);
		return undefined;
	}

	const [ctorOk, instance] = pcall(() => new ctor());
	if (!ctorOk) {
		warn(`Failed to construct behavior "${child.Name}": ${instance}`);
		return undefined;
	}

	return instance;
}

for (const child of script.GetChildren()) {
	if (child.Name === "Default") continue;

	const instance = instantiate(child as ModuleScript);
	if (instance !== undefined) behaviors.set(child.Name, instance);
}

/*
--------------------------------------------------------------------
--- Module
--------------------------------------------------------------------
*/
export default {
	Get(name: string): BehaviorModule {
		return behaviors.get(name) ?? new Default();
	},
};
