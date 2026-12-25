// XXX this entire module could be within KillerComponent's public api maybe?
/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
import { Trove } from "@rbxts/trove";
import { PathAgent } from "@rbxts/navigate";
import { KillerComponent } from "server/components/KillerComponent";
import { RunService } from "@rbxts/services";

/*
--------------------------------------------------------------------
--- Module
--------------------------------------------------------------------
*/

type PathData = { target?: Model; agent?: PathAgent; lastRun?: number };

// each killer gets its own entry via the model as key
const pathRegistry = new WeakMap<Model, PathData>();
const REPATH_INTERVAL = 0.5;

export = (killer: KillerComponent, trove: Trove): boolean => {
	const model = killer.instance;
	const hrp = model.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
	if (!hrp) {
		warn(`${model.GetFullName()} lacks HumanoidRootPart`);
		return false;
	}

	const target = killer.GetNearestCharacter(hrp.Position);

	if (!target) return false;

	const human = target.FindFirstChildOfClass("Humanoid");
	const targetHrp = target.FindFirstChild("HumanoidRootPart") as BasePart | undefined;

	// stop chasing a target that is dead or shielded
	if (!human || human.Health <= 0 || target.FindFirstChildOfClass("ForceField") || !targetHrp) return false;

	let data = pathRegistry.get(model);
	if (!data) {
		const created: PathData = {};
		data = created;
		pathRegistry.set(model, created);

		trove.add(() => {
			created.agent?.destroy();
			pathRegistry.delete(model);
		});
	}

	if (!data.agent)
		data.agent = new PathAgent(model, {
			agentParams: {
				AgentHeight: 5,
				AgentRadius: 2,
				AgentCanJump: true,
				Costs: { Roof: math.huge },
			},
			visualize: RunService.IsStudio(),
		});

	const now = os.clock();
	const targetChanged = target !== data.target;
	if (!targetChanged && data.lastRun !== undefined && now - data.lastRun < REPATH_INTERVAL) return true;

	data.target = target;
	data.lastRun = now;

	try {
		data.agent.run(targetHrp);
		return true;
	} catch (err) {
		warn(`path run failed for ${model.Name}: ${err}`);
		return false;
	}
};
