import { CommandContext } from "@rbxts/cmdr";
import { Dependency } from "@flamework/core";

import PlayerDataServiceClass from "server/services/PlayerDataService";
import type { ValidStats } from "server/services/PlayerDataService/types";
import CmdrConfig from "server/services/CmdrServer/config";

export = (context: CommandContext, player: Player, stat: ValidStats, ammount: number) => {
	const PlayerDataService = Dependency<PlayerDataServiceClass>();

	const ok = PlayerDataService.SetPlayerStat(player, stat, ammount);

	if (ok) context.Reply(`Updated ${player.Name}'s stat '${stat}' to ${ammount}.`, CmdrConfig.Colors.Success);
	else context.Reply(`Failed to update.`, CmdrConfig.Colors.Error);

	return "";
};
