import { CommandContext } from "@rbxts/cmdr";
import { Dependency } from "@flamework/core";
import { warn } from "@rbxts/logger";

import KillerServiceClass from "server/services/KillerService";
import RoundServiceClass from "server/services/RoundService";
import CmdrConfig from "server/services/CmdrServer/config";

export = (context: CommandContext, name: string) => {
	const KillerService = Dependency<KillerServiceClass>();
	const RoundService = Dependency<RoundServiceClass>();

	if (RoundService.IsEnding()) {
		context.Reply("Round is ending, try again in a moment.", CmdrConfig.Colors.Warn);
		return "";
	}

	if (!KillerService.IsValidName(name, true)) {
		context.Reply(`'${name}' is not a valid killer name.`, CmdrConfig.Colors.Error);
		return "";
	}

	context.Reply("Skipping round...", CmdrConfig.Colors.Info);

	RoundService.Stop(name, true)
		.andThen(() => context.Reply("Round skipped and the next round has started.", CmdrConfig.Colors.Success))
		.catch((e) => {
			warn(`[Command]: ${e}`);
			context.Reply(`Failed to skip round: ${e}`, CmdrConfig.Colors.Error);
		});

	return "";
};
