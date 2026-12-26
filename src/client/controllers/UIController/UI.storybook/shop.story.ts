import { create, root, source } from "@rbxts/vide";
import { Themes } from "client/controllers/UIController/Themes";
import { ShopFrame } from "client/controllers/UIController/screens/shop/ShopFrame";
import { ShopContainer } from "client/controllers/UIController/screens/shop/ShopContainer";
import { ITEMS } from "client/controllers/UIController/UI.storybook/mockData";

export = (target: GuiBase) => {
	let dispose: (() => void) | undefined;

	const theme = source(Themes.ColdDawn);
	const shopEnabled = source(true);
	const selectedItem = source(ITEMS[0].Name);
	const purchaseStatus = source("");
	const purchaseStatusColor = source(Color3.fromRGB(255, 255, 255));
	const pointsCount = source(1200);
	const survivalsCount = source(3);

	root((disposeRoot) => {
		dispose = disposeRoot;

		const shopFrame = ShopFrame({
			items: ITEMS,
			theme: () => theme(),
			selectedItem,
			survivalsCount,
			pointsCount,
			purchaseStatus,
			purchaseStatusColor,
			onSelect: (itemName: string) => {
				selectedItem(itemName);
				purchaseStatus("");
			},
			onPurchase: () => purchaseStatus("Purchase simulated"),
		});

		create("Frame")({
			Name: "ShopStory",
			Parent: target,
			Size: UDim2.fromScale(1, 1),
			BackgroundTransparency: 1,

			[1]: ShopContainer({
				theme: () => theme(),
				visible: shopEnabled,
				onClose: () => shopEnabled(false),
				onSoundToggle: () => {},
				shopFrameElement: shopFrame,
			}),
		});
	});

	return () => dispose?.();
};
