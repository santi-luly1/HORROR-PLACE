// --<<CLIENT>>--
import { Players } from "@rbxts/services";
import { Trove } from "@rbxts/trove";

const player = Players.LocalPlayer;
const mouse = player.GetMouse();

const MOUSE_ICON = "rbxasset://textures/GunCursor.png";
const RELOADING_ICON = "rbxasset://textures/GunWaitCursor.png";

export = (tool: Tool, trove: Trove) => {
	//Rescripted by Luckymaxer
	//[MODIFIED]

	// those `Infinite yield` errors were annoying
	let serverControl = tool.WaitForChild("ServerControl", 120) as RemoteFunction;
	let clientControl = tool.WaitForChild("ClientControl", 120) as RemoteFunction;

	let character: Model | undefined;
	let humanoid: Humanoid | undefined;
	let clickConnection: RBXScriptConnection | undefined;

	const invokeServer = (mode: string, value: unknown, arg: unknown) => {
		pcall(() => serverControl.InvokeServer(mode, value, arg));
	};

	const bindClientControl = () => {
		clientControl.OnClientInvoke = (mode: string, value: Sound) => {
			if (mode === "PlaySound" && value) value.Play();
		};
	};

	bindClientControl();

	trove.add(
		tool.Equipped.Connect(() => {
			character = tool.Parent as Model | undefined;

			humanoid = character?.FindFirstChildOfClass("Humanoid");
			if (!player || !humanoid || humanoid.Health === 0) return;

			clickConnection?.Disconnect();
			clickConnection = mouse.Button1Down.Connect(() => invokeServer("Click", true, mouse.Hit.Position));
			trove.add(clickConnection);
		}),
	);

	trove.add(
		tool.Unequipped.Connect(() => {
			character = undefined;
			humanoid = undefined;

			clickConnection?.Disconnect();
			clickConnection = undefined;

			mouse.Icon = "";
		}),
	);

	const updateIcon = () => {
		mouse.Icon = tool.Enabled ? MOUSE_ICON : RELOADING_ICON;
	};

	trove.add(
		tool.Equipped.Connect(() => {
			serverControl = tool.WaitForChild("ServerControl") as RemoteFunction;
			clientControl = tool.WaitForChild("ClientControl") as RemoteFunction;

			bindClientControl();
			updateIcon();
		}),
	);
	trove.add(tool.GetPropertyChangedSignal("Enabled").Connect(updateIcon));
};
