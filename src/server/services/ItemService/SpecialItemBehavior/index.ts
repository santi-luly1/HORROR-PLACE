// ------------------------------------------------------------------------------ Please nerf all gears inside this game, as for now, all of them can basically one-shot the killers.

/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
import type { BehaviorConstructor } from "server/services/ItemService/types";

/*
--------------------------------------------------------------------
--- Registry
--------------------------------------------------------------------
*/
const behaviors = new Map<string, BehaviorConstructor>();

for (const child of script.GetChildren()) {
	if (child.Name === "Default") continue;

	const [ok, mod] = pcall(() => require(child as ModuleScript) as Record<string, BehaviorConstructor | undefined>);
	if (!ok) {
		warn(`Failed to require gear "${child.Name}": ${mod}`);
		continue;
	}

	const ctor = mod[child.Name];
	if (ctor === undefined) {
		warn(`Gear "${child.Name}" has no export named "${child.Name}"`);
		continue;
	}

	behaviors.set(child.Name, ctor);
}

/*
--------------------------------------------------------------------
--- Module
--------------------------------------------------------------------
*/
export default {
	Get(name: string): BehaviorConstructor | undefined {
		return behaviors.get(name);
	},
};
