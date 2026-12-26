import { create, source } from "@rbxts/vide";
import type { Theme } from "client/controllers/UIController/Themes";
import { ItemData } from "client/controllers/ItemController/types";

export interface ItemCardProps {
	itemData: () => ItemData;
	theme: () => Theme;
	onPreview?: boolean;
	onSelect?: (selectedTool: string) => void;
}

export function ItemCard(props: ItemCardProps): Frame {
	const isHovered = source(false);
	const isPressed = source(false);
	const theme = () => props.theme();
	const itemData = () => props.itemData();

	const scale = () => (isPressed() ? 0.95 : isHovered() ? 1.05 : 1);

	return create("Frame")({
		Name: () => `Card_${itemData().Name}`,
		AnchorPoint: new Vector2(0.5, 0.5),
		Position: UDim2.fromScale(0.5, 0.5),
		Size: props.onPreview ? UDim2.fromScale(1, 1) : new UDim2(1.05, 0, 0, 250),
		BackgroundTransparency: () => (isHovered() ? 0.2 : 0.5),
		BackgroundColor3: () => theme().Colors.Secondary.Main(),

		[1]: create("UIScale")({
			Scale: scale,
		}),

		[2]: create("UICorner")({
			CornerRadius: () => new UDim(0, theme().CornerRadius["1"]() ?? 8),
		}),

		[3]: create("UIStroke")({
			Thickness: () => (isHovered() ? 2 : 1),
			Color: () => (isHovered() ? theme().Colors.Primary.Main() : theme().Colors.Secondary.Main()),
			Transparency: 0.3,
		}),

		[4]: create("ImageButton")({
			Name: "Hitbox",
			Size: UDim2.fromScale(1, 1),
			BackgroundTransparency: 1,
			MouseEnter: () => isHovered(true),
			MouseLeave: () => {
				isHovered(false);
				isPressed(false);
			},
			InputBegan: (input: InputObject) => {
				if (input.UserInputType === Enum.UserInputType.MouseButton1) isPressed(true);
			},
			InputEnded: (input: InputObject) => {
				if (input.UserInputType === Enum.UserInputType.MouseButton1) isPressed(false);
			},
			Activated: () => {
				if (props.onSelect && !props.onPreview) props.onSelect(itemData().Name);
			},
		}),

		[5]: create("ImageLabel")({
			Name: "Icon",
			AnchorPoint: new Vector2(0.5, 0.5),
			Position: UDim2.fromScale(0.5, 0.3),
			BackgroundTransparency: 1,
			Size: () => (isHovered() ? UDim2.fromScale(0.9, 1.05) : UDim2.fromScale(0.85, 0.85)),
			Image: () => itemData().TextureId,
			SizeConstraint: Enum.SizeConstraint.RelativeYY,
		}),

		[6]: create("TextLabel")({
			Name: "ItemName",
			AnchorPoint: new Vector2(0.5, 0.5),
			Position: () => (isHovered() ? UDim2.fromScale(0.5, 0.68) : UDim2.fromScale(0.5, 0.7)),
			Size: UDim2.fromScale(0.95, 0.2),
			BackgroundTransparency: 1,
			Text: () => itemData().Name,
			TextColor3: () => (isHovered() ? theme().Colors.Primary.Main() : theme().Colors.Secondary.Main()),
			TextSize: 20,
			TextXAlignment: Enum.TextXAlignment.Center,
			TextYAlignment: Enum.TextYAlignment.Center,
			Font: Enum.Font.GothamBold,
		}),

		[7]: create("TextLabel")({
			Name: "Price",
			AnchorPoint: new Vector2(0.5, 0.5),
			Position: UDim2.fromScale(0.5, 0.88),
			Size: UDim2.fromScale(1, 0.1),
			BackgroundTransparency: 1,
			Text: () => `${itemData().Price} Points`,
			TextColor3: () => theme().Colors.Success.Main(),
			TextSize: 20,
			TextXAlignment: Enum.TextXAlignment.Center,
			TextYAlignment: Enum.TextYAlignment.Center,
			Font: Enum.Font.GothamBold,
		}),
	});
}
