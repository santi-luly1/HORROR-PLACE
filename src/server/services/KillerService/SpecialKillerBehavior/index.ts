/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
import type { BehaviorConstructor } from "server/services/KillerService/types";
import { Default } from "./Default";

/*
--------------------------------------------------------------------
--- Registry
--------------------------------------------------------------------
*/
const behaviors = new Map<string, BehaviorConstructor>();

function loadConstructor(child: ModuleScript): BehaviorConstructor | undefined {
	const [ok, mod] = pcall(() => require(child) as Record<string, BehaviorConstructor | undefined>);
	if (!ok) {
		warn(`Failed to require behavior "${child.Name}": ${mod}`);
		return undefined;
	}

	const ctor = mod[child.Name];
	if (ctor === undefined) {
		warn(`Behavior "${child.Name}" has no export named "${child.Name}"`);
		return undefined;
	}

	return ctor;
}

for (const child of script.GetChildren()) {
	if (child.Name === "Default") continue;

	const ctor = loadConstructor(child as ModuleScript);
	if (ctor !== undefined) behaviors.set(child.Name, ctor);
}

/*
--------------------------------------------------------------------
--- Module
--------------------------------------------------------------------
*/
export default {
	Get(name: string): BehaviorConstructor {
		return behaviors.get(name) ?? Default;
	},
};
