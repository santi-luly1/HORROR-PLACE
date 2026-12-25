/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
import { Trove } from "@rbxts/trove";
import { BehaviorModule } from "server/services/KillerService/types";
import compute from "../Compute";
import { KillerComponent } from "server/components/KillerComponent";

/*
--------------------------------------------------------------------
--- Default (base) behavior
--------------------------------------------------------------------
*/
export class Default implements BehaviorModule {
	protected killer: KillerComponent;
	protected trove: Trove;
	private aiThread?: thread;

	constructor(killer: KillerComponent) {
		this.killer = killer;
		this.trove = new Trove();

		// killer owns this behavior's entire lifetime
		killer.trove.add(this.trove);
	}

	public Setup(): void {
		if (this.aiThread || !this.killer.IsAlive()) return;

		// AI fallback loop
		this.aiThread = task.spawn(() => {
			while (this.killer.IsAlive()) {
				const [ok, result] = pcall(compute, this.killer, this.trove);

				if (!ok) warn(`compute failed for ${this.killer.instance.Name}: ${result}`);

				// RunService.Heartbeat.Wait(); // sooo smooth
				if (ok && result === true) task.wait(0.25);
				else task.wait(0.5);
			}
		});
		this.trove.add(this.aiThread);
	}

	public OnPlayerKill(victim: Model): void {
		this.killer.PlaySound(this.GetKillSound());
		warn(`${this.killer.instance.Name} says L to ${victim.Name}`);
	}

	public DamageVictim(humanoid: Humanoid): void {
		if (humanoid.Health <= 0) return;

		humanoid.TakeDamage(20);

		if (humanoid.Health > 0) return;

		const victim = humanoid.Parent;
		if (victim && victim.IsA("Model")) this.OnPlayerKill(victim);
	}

	public OnHarm(): void {
		this.killer.PlaySound(this.GetHurtSound());
	}

	public GetBonkSound(): number {
		return 140110603417819;
	}

	public GetKillSound(): number {
		return 139771888058836;
	}

	public GetPerishSound(): number {
		return 135674621249840;
	}

	public GetHurtSound(): number {
		return 137171473068941;
	}

	public GetBonkDelay(): number {
		return 1.5;
	}

	public Destroy(): void {
		this.trove.clean();
	}
}
