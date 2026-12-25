/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
import { Trove } from "@rbxts/trove";
import { ItemComponent } from "server/components/ItemComponent"; // XXX: feel like we're reexporting stuff constantly by doing this.

/*
--------------------------------------------------------------------
--- Types
--------------------------------------------------------------------
*/
export type ItemData = {
	Price: number;
	Name: string;
	TextureId: string;
};

export interface ActiveItem {
	Tool: Tool;
	Player: Player;
	Component: ItemComponent;
	Trove: Trove;
}

export interface BehaviorModule {
	Setup: (this: BehaviorModule) => void;
	Destroy: (this: BehaviorModule) => void;
	GetPlayerFromEquipped: (this: BehaviorModule) => Player | undefined;
}

export type BehaviorConstructor = new (tool: Tool) => BehaviorModule;
