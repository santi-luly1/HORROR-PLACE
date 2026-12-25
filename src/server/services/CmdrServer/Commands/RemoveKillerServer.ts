import { CommandContext } from "@rbxts/cmdr";
import { Dependency } from "@flamework/core";
import { warn } from "@rbxts/logger";

import KillerServiceClass from "server/services/KillerService";
import RoundServiceClass from "server/services/RoundService";
import CmdrConfig from "server/services/CmdrServer/config";

export = (context: CommandContext, name: string) => {
	const KillerService = Dependency<KillerServiceClass>();
	const RoundService = Dependency<RoundServiceClass>();

	const currentKillers = KillerService.GetCurrentKillers();
	if (currentKillers.size() === 0) {
		context.Reply("No killers found.", CmdrConfig.Colors.Warn);
		return "";
	}

	if (!KillerService.IsValidName(name, true)) {
		context.Reply("Invalid name.", CmdrConfig.Colors.Error);
		return "";
	}

	let targets: typeof currentKillers;

	if (name === "*") targets = currentKillers;
	else if (name === "**") targets = [currentKillers[math.random(0, currentKillers.size() - 1)]];
	else {
		targets = KillerService.GetKillerInRound(name);

		if (targets.size() === 0) {
			context.Reply(`${name} was not found in round.`, CmdrConfig.Colors.Error);
			return "";
		}
	}

	const killedNames = targets.map((killer) => killer.name);
	for (const killer of targets) killer.Kill();

	// If nothing is left, end the round as skipped so survivors don't get points.
	// Would this generate a race condition between this function and RoundService's killer deaths handler?
	if (KillerService.GetCurrentKillers().size() === 0 && !RoundService.IsEnding())
		RoundService.Stop(undefined, true).catch((e) => warn(`[Command]: ${e}`));

	context.Reply(`Killed ${killedNames.join(", ")}.`, CmdrConfig.Colors.Success);
	return "";
};
