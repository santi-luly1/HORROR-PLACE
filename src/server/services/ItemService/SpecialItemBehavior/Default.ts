// --<<SERVER>>--
import { Players } from "@rbxts/services";
import { Trove } from "@rbxts/trove";
import { BehaviorModule } from "server/services/ItemService/types";

export abstract class Default implements BehaviorModule {
	protected trove: Trove;
	protected tool: Tool;
	protected handle: Part;

	constructor(tool: Tool) {
		this.trove = new Trove();
		this.tool = tool;
		this.handle = tool.FindFirstChild("Handle") as Part;

		this.trove.add(tool); // link for cleanup
	}

	public abstract Setup(): void;
	public Destroy(): void {
		this.trove.clean();
	}
	public GetPlayerFromEquipped(): Player | undefined {
		// assumes that the tool is equipped, thus being inside the player's character.
		return Players.GetPlayerFromCharacter(this.tool.Parent);
	}

	protected createSound(name: string, id: number, parent?: Instance): Sound {
		const sound = new Instance("Sound");
		sound.Name = name;
		sound.SoundId = `rbxassetid://${id}`;
		sound.Parent = parent ?? this.handle;
		return sound;
	}

	protected createAnimation(name: string, id: number, parent?: Instance): Animation {
		const anim = new Instance("Animation");
		anim.Name = name;
		anim.AnimationId = `rbxassetid://${id}`;
		anim.Parent = parent ?? this.tool;
		return anim;
	}
}
