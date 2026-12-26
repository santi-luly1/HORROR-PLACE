import { create, source } from "@rbxts/vide";
import type { Theme } from "client/controllers/UIController/Themes";

export interface ShopToggleButtonProps {
	theme: () => Theme;
	shopEnabled: () => boolean;
	onToggle: () => void;
}

export function ShopToggleButton(props: ShopToggleButtonProps): Frame {
	const isHovered = source(false);
	const isPressed = source(false);
	const theme = () => props.theme();

	const scale = () => (isPressed() ? 0.85 : isHovered() ? 1.15 : 1);
	const color = () => (isHovered() ? theme().Colors.Primary.Main : theme().Colors.Primary.Main);

	return create("Frame")({
		Name: "ToggleShopContainer",
		AnchorPoint: new Vector2(1, 1),
		Position: UDim2.fromScale(0.9975, 0.995),
		Size: UDim2.fromOffset(64, 64),
		BackgroundTransparency: 1,
		[1]: create("UIScale")({
			Scale: scale,
		}),

		[2]: create("ImageButton")({
			Name: "ToggleShop",
			AnchorPoint: new Vector2(0.5, 0.5),
			Position: UDim2.fromScale(0.5, 0.5),
			Size: UDim2.fromScale(1, 1),
			BackgroundTransparency: 1,
			Image: "rbxassetid://13852158988",
			ImageColor3: color(),
			Rotation: () => (props.shopEnabled() ? 15 : 0),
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
			Activated: () => props.onToggle(),
			[1]: create("UIStroke")({
				Color: color(),
				Thickness: () => (isHovered() ? 3 : 2),
				Transparency: 0.2,
			}),
		}),
	});
}
