/*
[=[
	@class KillerComponent
    @author santi-luly1
    @description Main API for killer object
]=]
*/

/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
import { Players } from "@rbxts/services";
import { Component, BaseComponent } from "@flamework/components";
import { Trove } from "@rbxts/trove";
import { info, debug, warn } from "@rbxts/logger";
import type * as Types from "server/services/KillerService/types";
import SpecialKillerBehavior from "server/services/KillerService/SpecialKillerBehavior";

/*
--------------------------------------------------------------------
--- Module
--------------------------------------------------------------------
*/
@Component()
export class KillerComponent extends BaseComponent<{}, Model> implements Types.Killer {
	/*
	--------------------------------------------------------------------
	--- Variables
	--------------------------------------------------------------------
	*/
	declare public id: number; // KillerService.ts handles this.
	public name!: string;
	public humanoid!: Humanoid;
	public humanoidRootPart!: BasePart;
	public hitbox!: BasePart;
	public alive = true;
	public maxHealth!: number;
	public health!: number;
	public lastDamageTime = 0;
	public behavior!: Types.BehaviorModule;
	public trove = new Trove();
	public state!: Enum.HumanoidStateType;

	private readonly MODEL_CLEANUP_DELAY = 10;

	// runtime
	private anims: Map<number, Animation> = new Map();
	private activeTracks: Set<AnimationTrack> = new Set();
	private animator!: Animator;
	private initialized = false;

	/*
	--------------------------------------------------------------------
	--- Constructor
	--------------------------------------------------------------------
	*/
	public Init(id: number): void {
		assert(!this.initialized, "KillerComponent is already initialized.");

		const model = this.instance;
		const behavior = SpecialKillerBehavior.Get(model.Name);

		const humanoid = model.FindFirstChildOfClass("Humanoid");
		const humanoidRootPart = model.FindFirstChild("HumanoidRootPart") as BasePart | undefined;
		const hitbox = model.FindFirstChild("hitbox") as BasePart | undefined;

		assert(humanoid, `Killer "${model.Name}" is missing a Humanoid.`);
		assert(humanoidRootPart, `Killer "${model.Name}" is missing a HumanoidRootPart.`);
		assert(hitbox, `Killer "${model.Name}" is missing a hitbox.`);

		this.id = id;
		this.name = model.Name;
		this.humanoid = humanoid;
		this.humanoidRootPart = humanoidRootPart;
		this.hitbox = hitbox;
		this.alive = true;
		this.maxHealth = humanoid.MaxHealth;
		this.health = this.maxHealth;
		this.lastDamageTime = 0;
		this.behavior = new behavior(this);
		this.state = humanoid.GetState();

		this.animator = humanoid.FindFirstChildOfClass("Animator") ?? new Instance("Animator");
		this.animator.Parent = humanoid;

		this.trove.attachToInstance(model);

		// anims
		this.trove.add(() => {
			for (const track of this.activeTracks) if (track.IsPlaying) track.Stop();

			this.activeTracks.clear();
			this.anims.clear();
		});

		this.setupStandardBehavior();

		this.initialized = true;
		info(`[${script.Name}] Killer ${this.name} initialized with id ${this.id}`);
	}

	/*
	--------------------------------------------------------------------
	--- Helpers / Behavior
	--------------------------------------------------------------------
	*/
	private setupStandardBehavior() {
		const hum = this.humanoid;

		// humanoid defaults
		hum.WalkSpeed = 16;
		hum.UseJumpPower = true;
		hum.AutoJumpEnabled = true;
		hum.JumpPower = 50;

		// model setup
		this.instance.SetAttribute("killer", true);

		// subscribers
		this.trove.add(hum.Died.Once(() => this.Kill()));

		this.trove.add(
			hum.HealthChanged.Connect((health) => {
				this.health = health;
				if (!this.alive) return;
				this.behavior.OnHarm();
			}),
		);

		this.trove.add(
			hum.GetPropertyChangedSignal("Sit").Connect(() => {
				if (!hum.Sit) return;
				task.delay(5, () => {
					if (this.alive && this.humanoid.Parent) this.humanoid.Jump = true;
				});
			}),
		);

		let canHit = true;

		this.trove.add(
			this.hitbox.Touched.Connect((hit) => {
				const char = hit.Parent;
				const targetHum = char && char.FindFirstChildOfClass("Humanoid");

				if (
					canHit &&
					char &&
					targetHum &&
					targetHum.Health > 0 &&
					!char.FindFirstChildOfClass("ForceField") &&
					char.GetAttribute("killer") !== true
				) {
					canHit = false;

					this.PlaySound(this.behavior.GetBonkSound(), { Volume: 0.5 });

					this.behavior.DamageVictim(targetHum);
					debug(`[${script.Name}] Killer ${this.name} bonked ${char.Name}`);

					task.delay(this.behavior.GetBonkDelay(), () => (canHit = true));
				}
			}),
		);

		this.hitbox.Transparency = 0.95;
	}

	/*
	--------------------------------------------------------------------
	--- Public API
	--------------------------------------------------------------------
	*/
	public IsAlive(): boolean {
		return this.alive;
	}

	public GetNearestCharacter(fromPosition: Vector3): Model | undefined {
		let character: Model | undefined;
		let dist = math.huge;

		for (const player of Players.GetPlayers()) {
			const candidate = player.Character;
			const position = candidate?.PrimaryPart?.Position;

			if (!candidate || !position) continue;

			const d = position.sub(fromPosition).Magnitude;
			if (d < dist) {
				character = candidate;
				dist = d;
			}
		}

		return character;
	}

	public Damage(amount: number): boolean {
		if (!this.alive || amount <= 0) {
			warn(`[${script.Name}] Ignored damage to killer ${this.name}: amount ${amount}, alive ${this.alive}`);
			return false;
		}

		this.lastDamageTime = os.clock();
		this.health = math.clamp(this.health - amount, 0, this.maxHealth);
		this.humanoid.Health = this.health;
		debug(`[${script.Name}] Killer ${this.name} took ${amount} damage, health now ${this.health}`);

		this.PlaySound(this.behavior.GetBonkSound(), { Volume: 0.5 });

		// is this needed
		if (this.health <= 0) this.Kill();

		return true;
	}

	public SetState(state: Enum.HumanoidStateType): void {
		this.state = state;
		debug(`[${script.Name}] Killer ${this.name} state set to ${state}`);
	}

	public Kill(): void {
		if (!this.alive) return;
		this.alive = false;

		this.humanoid.Health = 0;

		this.PlaySound(this.behavior.GetPerishSound(), { Volume: 1.0 });
		info(`[${script.Name}] Killer ${this.name} was killed`);

		this.destroy();
	}

	public TeleportTo(cframe: CFrame): void {
		this.humanoidRootPart.CFrame = cframe;
	}

	public PlaySound(soundId: number, props?: { Volume?: number; Looped?: boolean }): Sound {
		const track = new Instance("Sound");
		track.Parent = this.humanoidRootPart;
		track.SoundId = `rbxassetid://${soundId}`;

		if (props) {
			track.Volume = props.Volume ?? 1;
			track.Looped = props.Looped ?? false;
		}

		const endedConn = track.Ended.Connect(() => {
			endedConn.Disconnect();
			track.Destroy();
		});
		// wait for load
		task.spawn(() => {
			let attempts = 0;
			while (!track.IsLoaded && track.Parent && attempts < 100) {
				attempts++;
				task.wait(0.1);
			}
			if (track.Parent) track.Play();
		});

		// safety net for one-shot sounds that never load or never end
		if (!track.Looped) {
			// just 60s?
			task.delay(60, () => {
				if (track.Parent) track.Destroy();
			});
		}

		return track;
	}

	public PlayAnimation(id: number): AnimationTrack {
		let anim = this.anims.get(id);
		if (!anim) {
			anim = new Instance("Animation");
			anim.AnimationId = `rbxassetid://${id}`;
			this.anims.set(id, anim);
			this.trove.add(anim);
		}

		const animTrack = this.animator.LoadAnimation(anim);
		animTrack.Stopped.Once(() => this.activeTracks.delete(animTrack));
		animTrack.Play();
		this.activeTracks.add(animTrack);
		debug(`[${script.Name}] Killer ${this.name} playing animation ${id}`);
		return animTrack;
	}

	public override destroy(): void {
		if (this.alive) return this.Kill();

		this.trove.clean();

		task.delay(this.MODEL_CLEANUP_DELAY, () => {
			if (this.instance.Parent) this.instance.Destroy();
		});

		super.destroy();
	}
}
