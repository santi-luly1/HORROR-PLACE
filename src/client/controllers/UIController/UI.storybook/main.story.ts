import { create, root, source } from "@rbxts/vide";
import { Themes } from "client/controllers/UIController/Themes";
import { MainScreen } from "client/controllers/UIController/screens/MainScreen";
import { ITEMS, MAPS } from "client/controllers/UIController/UI.storybook/mockData";

export = (target: GuiBase) => {
	let dispose: (() => void) | undefined;

	const isLight = source(false);
	const theme = source(Themes.CrimsonFog);
	const shopEnabled = source(false);
	const selectedItem = source(ITEMS[0].Name);
	const purchaseStatus = source("");
	const purchaseStatusColor = source(Color3.fromRGB(255, 255, 255));
	const pointsCount = source(1200);
	const survivalsCount = source(3);
	const mapOptions = source(MAPS);
	const votes = source(new Map<string, number>());
	const votingTimer = source(15);
	const votingWinner = source("");
	const votingVisible = source(true);

	root((disposeRoot) => {
		dispose = disposeRoot;

		create("Frame")({
			Name: "UI",
			Parent: target,
			Size: UDim2.fromScale(1, 1),
			BackgroundTransparency: 1,

			[1]: MainScreen({
				items: ITEMS,
				theme: () => theme(),
				shopEnabled,
				selectedItem,
				purchaseStatus,
				purchaseStatusColor,
				pointsCount,
				survivalsCount,
				onSelectItem: (itemName: string) => {
					selectedItem(itemName);
					purchaseStatus("");
				},
				onPurchase: () => purchaseStatus("Purchase simulated"),
				onSoundToggle: () => {},

				mapOptions,
				votes,
				votingTimer,
				votingWinner,
				votingVisible,
				onVote: (mapName: string) => {
					const nextVotes = new Map<string, number>();
					for (const [name, count] of votes()) nextVotes.set(name, count);
					nextVotes.set(mapName, (nextVotes.get(mapName) ?? 0) + 1);
					votes(nextVotes);
				},
			}),

			[2]: create("ImageButton")({
				Name: "ThemeToggle",
				AnchorPoint: new Vector2(1, 0),
				Position: UDim2.fromScale(0.9975, 0.005),
				Size: UDim2.fromOffset(20, 20),
				BackgroundTransparency: 1,
				Image: () => (isLight() ? "rbxassetid://13852158988" : "rbxassetid://6035140766"),
				ImageColor3: () => (isLight() ? Color3.fromHex("#eab308") : Color3.fromHex("#3b82f6")),
				Activated: () => {
					isLight(!isLight());
					theme(isLight() ? Themes.ColdDawn : Themes.CrimsonFog);
				},

				[1]: create("UIScale")({
					Scale: 2,
				}),
				[2]: create("UICorner")({
					CornerRadius: new UDim(0, 2),
				}),
			}),
		});
	});

	return () => dispose?.();
};
