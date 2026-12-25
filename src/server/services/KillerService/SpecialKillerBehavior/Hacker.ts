/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
import { RunService } from "@rbxts/services";
import { Default } from "./Default";
import { KillerComponent } from "server/components/KillerComponent";

/*
--------------------------------------------------------------------
--- Module
--------------------------------------------------------------------
*/

export class Hacker extends Default {
	constructor(killer: KillerComponent) {
		super(killer);
	}

	public Setup(): void {
		const killer = this.killer;
		if (!killer.IsAlive()) return;

		killer.humanoid.WalkSpeed = 24;

		// Noclip
		for (const part of killer.instance.GetDescendants()) {
			if (part.IsA("BasePart")) part.CanCollide = false;
		}

		this.trove.add(
			killer.instance.DescendantAdded.Connect((descendant) => {
				if (descendant.IsA("BasePart")) descendant.CanCollide = false;
			}),
		);

		const ambience = killer.PlaySound(123437024423007, { Looped: true, Volume: 0.5 }); // ambience
		this.trove.add(ambience);

		// AI
		this.trove.add(
			task.spawn(() => {
				while (killer.IsAlive()) {
					RunService.Heartbeat.Wait(); // sooo smooth

					const target = killer.GetNearestCharacter(killer.humanoidRootPart.Position);
					const human = target?.FindFirstChildOfClass("Humanoid");

					if (!target || !human || human.Health <= 0 || target.FindFirstChildOfClass("ForceField")) {
						task.wait(0.5); // we wait so Roblox does not explode
						continue;
					}

					killer.humanoid.MoveTo(target.GetPivot().Position);
				}
			}),
		);
	}

	public GetBonkSound(): number {
		return 99928861785298;
	}

	public GetKillSound(): number {
		return 4697392376;
	}

	public GetPerishSound(): number {
		return 135674621249840;
	}

	public GetBonkDelay(): number {
		return 1.5;
	}
}
