/*
[=[
	@class PlayerDeathHandler
    @author santi-luly1
    @description Server death manager for players
	@note Maybe I could give this module some use, like being the one handling the player's death instead of just "Humanoid.Health = 0" on modules.
]=]
*/

import { Players } from "@rbxts/services";
import { Service, OnInit, OnStart } from "@flamework/core";
import { info, debug, warn } from "@rbxts/logger";
import SoundsIndex from "./sounds";

@Service()
export default class PlayerDeathHandlerClass implements OnInit, OnStart {
	/*
	--------------------------------------------------------------------
	--- Init / Start
	--------------------------------------------------------------------
	*/

	public onInit() {}

	public onStart() {
		const handleCharacter = (player: Player, character: Model) => {
			// player.SetAttribute("Dead", false) // little bug (race conditions)
			player.SetAttribute("Dead", false);
			debug(`[${script.Name}] ${player.Name}'s character loaded`);

			const hum = character.WaitForChild("Humanoid", 30) as Humanoid | undefined; // will this yield for the entire server? Hmmm
			if (!hum) {
				warn(`[${script.Name}] ${player.Name}'s character has no Humanoid`);
				return;
			}

			hum.Died.Once(() => {
				// warn(`[{script.Name}] Player {player.Name} has died.`)
				player.SetAttribute("Dead", true);
				info(`[${script.Name}] ${player.Name} has died`);
				const root =
					character.PrimaryPart ?? (character.FindFirstChild("HumanoidRootPart") as BasePart | undefined);
				if (!root) return;

				// generic sound
				const soundId = SoundsIndex[math.random(0, SoundsIndex.size() - 1)];
				const track = new Instance("Sound", root);
				track.SoundId = `rbxassetid://${soundId}`;
				track.Ended.Once(
					() => track.Destroy(), // would this even be needed? Character is gonna respawn, deleting this in the process anyways
				);
				track.Play();
			});
		};

		const onPlayer = (player: Player) => {
			player.CharacterAdded.Connect((character) => handleCharacter(player, character));
			if (player.Character) handleCharacter(player, player.Character);
		};

		Players.PlayerAdded.Connect(onPlayer);
		for (const player of Players.GetPlayers()) onPlayer(player);
	}
}
