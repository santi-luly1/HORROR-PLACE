// --<<CLIENT>>--
import { Trove } from "@rbxts/trove";

export = (tool: Tool, trove: Trove) => {
	// listen
	trove.add(
		tool.Activated.Connect(() => {
			print("Active");
		}),
	);

	trove.add(
		tool.Equipped.Connect(() => {
			print("Equip");
		}),
	);

	trove.add(
		tool.Unequipped.Connect(() => {
			print("Unequip");
		}),
	);
};
