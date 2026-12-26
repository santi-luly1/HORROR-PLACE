import { create } from "@rbxts/vide";
import type { Theme } from "client/controllers/UIController/Themes";

export interface ShopContainerProps {
	theme: () => Theme;
	visible: () => boolean;
	onClose: () => void;
	onSoundToggle: () => void;
	shopFrameElement: Frame;
}

export function ShopContainer(props: ShopContainerProps): Frame {
	const isOpen = () => props.visible();
	const theme = () => props.theme();

	return create("Frame")({
		Name: "ShopContainer",
		BackgroundTransparency: () => (isOpen() ? 0.25 : 1),
		BackgroundColor3: () => theme().Colors.Background.Main(),
		Size: UDim2.fromScale(0.5, 0.6),
		AnchorPoint: new Vector2(0.5, 0.5),
		Position: () => (isOpen() ? UDim2.fromScale(0.5, 0.5) : UDim2.fromScale(0.5, 0.6)),
		Visible: () => isOpen(),

		[1]: create("UIScale")({
			Scale: () => (isOpen() ? 1 : 0.8),
		}),

		[2]: create("UICorner")({
			CornerRadius: new UDim(0, 12),
		}),

		[3]: create("UIStroke")({
			Color: () => theme().Colors.Primary.Main(),
			Thickness: () => (isOpen() ? 3 : 1),
			Transparency: () => (isOpen() ? 0.125 : 1),
			ApplyStrokeMode: Enum.ApplyStrokeMode.Border,
			LineJoinMode: Enum.LineJoinMode.Round,
		}),

		[4]: create("Frame")({
			Name: "Backdrop",
			Size: UDim2.fromScale(1, 1),
			BackgroundTransparency: 0.5,
			BackgroundColor3: Color3.fromRGB(0, 0, 0),
			ZIndex: -1,

			[1]: create("UICorner")({
				CornerRadius: new UDim(0, 12),
			}),
		}),

		[5]: create("Frame")({
			Name: "TopbarContainer",
			AnchorPoint: new Vector2(0.5, 0),
			Position: UDim2.fromScale(0.5, 0),
			Size: UDim2.fromScale(1, 0.08),
			BackgroundTransparency: 0.5,
			BackgroundColor3: () => theme().Colors.Primary.Main(),

			// --- SOUND
			[1]: create("ImageButton")({
				Name: "SoundToggle",
				AnchorPoint: new Vector2(1, 0.5),
				Position: UDim2.fromScale(0.945, 0.5),
				Size: UDim2.fromOffset(32, 32),
				BackgroundTransparency: 1,
				Image: "rbxassetid://10814531047",
				ImageColor3: Color3.fromRGB(239, 68, 68),
				Activated: () => props.onSoundToggle(),
			}),

			// --- CLOSE
			[2]: create("ImageButton")({
				Name: "CloseButton",
				AnchorPoint: new Vector2(1, 0.5),
				Position: UDim2.fromScale(0.99, 0.5),
				Size: UDim2.fromOffset(32, 32),
				BackgroundTransparency: 1,
				Image: "rbxassetid://13405228418",
				ImageColor3: Color3.fromRGB(239, 68, 68),
				Activated: () => props.onClose(),
			}),

			[3]: create("TextLabel")({
				Name: "Title",
				AnchorPoint: new Vector2(0.5, 0.5),
				Size: UDim2.fromScale(0.5, 0.7),
				Position: UDim2.fromScale(0.5, 0.5),
				BackgroundTransparency: 1,
				Text: "Item Shop",
				TextColor3: () => theme().Colors.Secondary.Main(),
				TextXAlignment: Enum.TextXAlignment.Center,
				TextYAlignment: Enum.TextYAlignment.Center,
				Font: Enum.Font.GothamBold,

				[1]: create("UIStroke")({
					Color: () => theme().Colors.Primary.Light(),
					Thickness: 1,
					Transparency: 0.3,
					ApplyStrokeMode: Enum.ApplyStrokeMode.Contextual,
					LineJoinMode: Enum.LineJoinMode.Round,
				}),
			}),
		}),

		[6]: props.shopFrameElement,
	});
}
