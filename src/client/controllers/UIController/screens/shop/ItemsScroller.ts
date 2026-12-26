import { create, derive } from "@rbxts/vide";
import type { Theme } from "client/controllers/UIController/Themes";
import { ItemCard } from "client/controllers/UIController/components/shop/ItemCard";
import { ItemData } from "client/controllers/ItemController/types";

export interface ItemsScrollerProps {
	items: ItemData[];
	theme: Theme;
	onSelect: (itemName: string) => void;
}

export function ItemsScroller(props: ItemsScrollerProps) {
	const theme = () => props.theme;
	const cards = props.items
		.sort((a, b) => a.Name < b.Name)
		.map((itemData) => ItemCard({ theme, itemData: () => itemData, onSelect: props.onSelect }));

	return create("ScrollingFrame")({
		Name: "Items",
		Size: UDim2.fromScale(1, 1),
		AnchorPoint: new Vector2(0, 0),
		Position: UDim2.fromScale(0, 0),
		ScrollBarThickness: 6,
		AutomaticCanvasSize: Enum.AutomaticSize.Y,
		CanvasSize: UDim2.fromScale(0, 0),

		[1]: [
			create("UIStroke")({
				Color: derive(() => theme().Colors.Primary.Light()),
				Thickness: 0.75,
				Transparency: 0.5,
				LineJoinMode: Enum.LineJoinMode.Round,
			}),

			create("UIListLayout")({
				FillDirection: Enum.FillDirection.Horizontal,
				HorizontalAlignment: Enum.HorizontalAlignment.Left,
				VerticalAlignment: Enum.VerticalAlignment.Top,
				Padding: new UDim(0, 12),
				Wraps: true,
			}),

			create("UIPadding")({
				PaddingTop: new UDim(0, 10),
				PaddingBottom: new UDim(0, 10),
				PaddingLeft: new UDim(0, 10),
				PaddingRight: new UDim(0, 10),
			}),

			...cards,
		],
	});
}
