/*
--------------------------------------------------------------------
--- Types
--------------------------------------------------------------------
*/
import { Trove } from "@rbxts/trove";

export interface ItemData {
	Price: number;
	Name: string;
	TextureId: string;
}

export type ItemListener = (tool: Tool, trove: Trove) => void;
