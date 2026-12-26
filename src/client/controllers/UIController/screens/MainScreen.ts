import { create } from "@rbxts/vide";
import type { Source } from "@rbxts/vide";
import type { ItemData } from "client/controllers/ItemController/types";
import type { Theme } from "client/controllers/UIController/Themes";
import { ShopFrame } from "client/controllers/UIController/screens/shop/ShopFrame";
import { ShopContainer } from "client/controllers/UIController/screens/shop/ShopContainer";
import { ShopToggleButton } from "client/controllers/UIController/screens/shop/ShopToggleButton";
import { MapVotingFrame } from "client/controllers/UIController/screens/voting/MapVotingFrame";
import type { MapData } from "client/controllers/UIController";

export type MainScreenProps = {
	items: ItemData[];
	theme: () => Theme;

	shopEnabled: Source<boolean>;
	selectedItem: Source<string>;
	purchaseStatus: Source<string>;
	purchaseStatusColor: Source<Color3>;
	pointsCount: Source<number>;
	survivalsCount: Source<number>;
	onSelectItem: (itemName: string) => void;
	onPurchase: () => void;
	onSoundToggle: () => void;

	mapOptions: Source<MapData[]>;
	votes: Source<Map<string, number>>;
	votingTimer: Source<number>;
	votingWinner: Source<string>;
	votingVisible: Source<boolean>;
	onVote: (mapName: string) => void;
};

export function MainScreen(props: MainScreenProps): Frame {
	const shopFrame = ShopFrame({
		items: props.items,
		theme: props.theme,
		selectedItem: props.selectedItem,
		survivalsCount: props.survivalsCount,
		pointsCount: props.pointsCount,
		purchaseStatus: props.purchaseStatus,
		purchaseStatusColor: props.purchaseStatusColor,
		onSelect: props.onSelectItem,
		onPurchase: props.onPurchase,
	});

	return create("Frame")({
		Name: "MainContainer",
		Size: UDim2.fromScale(1, 1),
		Position: UDim2.fromScale(0, 0),
		BackgroundTransparency: 1,

		[1]: ShopToggleButton({
			theme: props.theme,
			shopEnabled: props.shopEnabled,
			onToggle: () => props.shopEnabled(!props.shopEnabled()),
		}),
		[2]: ShopContainer({
			theme: props.theme,
			visible: props.shopEnabled,
			onClose: () => props.shopEnabled(false),
			onSoundToggle: props.onSoundToggle,
			shopFrameElement: shopFrame,
		}),
		[3]: MapVotingFrame({
			theme: props.theme,
			visible: props.votingVisible,
			mapOptions: props.mapOptions,
			votes: props.votes,
			timer: props.votingTimer,
			winner: props.votingWinner,
			onVote: props.onVote,
			onClose: () => props.votingVisible(false),
		}),
	});
}
