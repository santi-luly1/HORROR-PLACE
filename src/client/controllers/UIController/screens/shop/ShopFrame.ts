import { create, source } from "@rbxts/vide";
import { DetailsPanel } from "./DetailsPanel";
import { ItemsScroller } from "./ItemsScroller";
import type { Theme } from "client/controllers/UIController/Themes";
import { ItemData } from "client/controllers/ItemController/types";

export interface ShopFrameProps {
	items: ItemData[];
	theme: () => Theme;
	selectedItem: () => string;
	survivalsCount: () => number;
	pointsCount: () => number;
	purchaseStatus: () => string;
	purchaseStatusColor: () => Color3;
	onSelect: (itemName: string) => void;
	onPurchase: () => void;
}

export function ShopFrame(props: ShopFrameProps): Frame {
	const contentAlpha = source(0);
	const theme = () => props.theme();

	task.delay(0.2, () => {
		contentAlpha(1);
	});

	return create("Frame")({
		Name: "Shop",
		AnchorPoint: new Vector2(0.5, 0.5),
		Size: UDim2.fromScale(0.985, 0.88),
		Position: UDim2.fromScale(0.5, 0.545),
		BackgroundTransparency: 1,

		[1]: create("UIStroke")({
			Color: () => theme().Colors.Secondary.Dark(),
			Thickness: () => 0.75 * contentAlpha(),
			Transparency: () => 1 - contentAlpha(),
			LineJoinMode: Enum.LineJoinMode.Round,
		}),

		[2]: create("Frame")({
			Name: "ItemsSection",
			Size: UDim2.fromScale(0.715, 1),
			BackgroundTransparency: 1,
			ClipsDescendants: true,

			[1]: ItemsScroller({
				items: props.items,
				theme: props.theme(),
				onSelect: props.onSelect,
			}),
		}),

		[3]: create("Frame")({
			Name: "DetailsSection",
			Size: UDim2.fromScale(0.285, 1),
			AnchorPoint: new Vector2(1, 0),
			Position: UDim2.fromScale(1, 0),
			BackgroundTransparency: 1,

			[1]: DetailsPanel({
				items: props.items,
				theme: props.theme(),
				selectedItem: props.selectedItem,
				survivalsCount: props.survivalsCount,
				pointsCount: props.pointsCount,
				purchaseStatus: props.purchaseStatus,
				purchaseStatusColor: props.purchaseStatusColor,
				onPurchase: props.onPurchase,
			}),
		}),
	});
}
