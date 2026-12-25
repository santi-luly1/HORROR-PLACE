// <--<<CLIENT>>--
import { Players } from "@rbxts/services";
import { Trove } from "@rbxts/trove";

const player = Players.LocalPlayer;
const Mouse_Icon = "rbxasset://textures/GunCursor.png";
const Reloading_Icon = "rbxasset://textures/GunWaitCursor.png";
const mouse = player.GetMouse();

export = (tool: Tool, trove: Trove) => {
	const updateIcon = () => {
		mouse.Icon = tool.Enabled ? Mouse_Icon : Reloading_Icon;
	};

	trove.add(tool.Equipped.Connect(updateIcon));
	trove.add(tool.Unequipped.Connect(() => (mouse.Icon = "")));
	trove.add(tool.GetPropertyChangedSignal("Enabled").Connect(updateIcon));

	tool.Destroying.Once(() => (mouse.Icon = ""));
};
