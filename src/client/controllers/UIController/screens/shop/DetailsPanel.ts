import { create, derive, effect, source } from "@rbxts/vide";
import type { Source } from "@rbxts/vide";
import type { Theme } from "client/controllers/UIController/Themes";
import { ItemCard } from "client/controllers/UIController/components/shop/ItemCard";
import { formatWithCommas } from "client/controllers/UIController/Format";
import { ItemData } from "client/controllers/ItemController/types";

export interface DetailsPanelProps {
	items: ItemData[];
	theme: Theme;
	selectedItem: Source<string>;
	survivalsCount: Source<number>;
	pointsCount: Source<number>;
	purchaseStatus: Source<string>;
	purchaseStatusColor: Source<Color3>;
	onPurchase: () => void;
}

export function DetailsPanel(props: DetailsPanelProps) {
	const theme = () => props.theme;
	const statusAlpha = source(0);
	let lastStatus = "";

	const selectedData = () => props.items.find((item) => item.Name === props.selectedItem())!;

	effect(() => {
		const current = props.purchaseStatus();
		if (current !== lastStatus && current !== "") {
			lastStatus = current;
			statusAlpha(0);
			task.spawn(() => {
				task.wait(0.05);
				statusAlpha(1);
			});
		}
	});

	return create("Frame")({
		Name: "DetailsPanel",
		BackgroundTransparency: 0.85,
		BackgroundColor3: derive(() => theme().Colors.Base.Dark()),
		Size: UDim2.fromScale(1, 1),
		Position: UDim2.fromScale(1, 0),
		AnchorPoint: new Vector2(1, 0),

		[1]: [
			create("UIStroke")({
				Thickness: 0.75,
				Color: derive(() => theme().Colors.Primary.Dark()),
				Transparency: 0.5,
			}),

			create("UICorner")({
				CornerRadius: new UDim(0, 8),
			}),

			create("Frame")({
				Name: "SurvivalsContainer",
				Size: UDim2.fromScale(0.75, 0.05),
				Position: UDim2.fromScale(0.125, 0.05),
				BackgroundColor3: derive(() => theme().Colors.Primary.Dark()),
				BackgroundTransparency: 0.75,

				[1]: [
					create("UICorner")({
						CornerRadius: new UDim(0, 6),
					}),
					create("UIStroke")({
						Color: derive(() => theme().Colors.Primary.Main()),
						Thickness: 1.5,
						Transparency: 0.3,
					}),
					create("TextLabel")({
						Name: "SurvivalsDisplay",
						Size: UDim2.fromScale(1, 1),
						AnchorPoint: new Vector2(0.5, 0.5),
						Position: UDim2.fromScale(0.5, 0.5),
						BackgroundTransparency: 1,
						Text: derive(() => `🏆 Survivals: ${formatWithCommas(math.round(props.survivalsCount()))}`),
						Font: Enum.Font.GothamBold,
						TextSize: derive(() => theme().TextSize["1.25"]()),
						TextColor3: derive(() => theme().Colors.Primary.Main()),
						TextXAlignment: Enum.TextXAlignment.Center,
						TextYAlignment: Enum.TextYAlignment.Center,
					}),
				],
			}),

			create("Frame")({
				Name: "PointsContainer",
				Size: UDim2.fromScale(0.75, 0.05),
				Position: UDim2.fromScale(0.125, 0.125),
				BackgroundColor3: derive(() => theme().Colors.Secondary.Dark()),
				BackgroundTransparency: 0.75,

				[1]: [
					create("UICorner")({
						CornerRadius: new UDim(0, 6),
					}),
					create("UIStroke")({
						Color: derive(() => theme().Colors.Secondary.Main()),
						Thickness: 1.5,
						Transparency: 0.3,
					}),
					create("TextLabel")({
						Name: "PointsDisplay",
						Size: UDim2.fromScale(1, 1),
						AnchorPoint: new Vector2(0.5, 0.5),
						Position: UDim2.fromScale(0.5, 0.5),
						BackgroundTransparency: 1,
						Text: derive(() => `💎 Points: ${formatWithCommas(math.round(props.pointsCount()))}`),
						Font: Enum.Font.GothamBold,
						TextSize: derive(() => theme().TextSize["1.25"]()),
						TextColor3: derive(() => theme().Colors.Secondary.Main()),
						TextXAlignment: Enum.TextXAlignment.Center,
						TextYAlignment: Enum.TextYAlignment.Center,
					}),
				],
			}),

			create("Frame")({
				Name: "SelectedItem",
				AnchorPoint: new Vector2(0.5, 0.5),
				Position: UDim2.fromScale(0.5, 0.475),
				Size: UDim2.fromScale(0.9, 0.5),
				BackgroundTransparency: 1,

				[1]: [ItemCard({ theme, itemData: selectedData, onPreview: true })],
			}),

			create("TextButton")({
				Name: "PurchaseButton",
				Size: UDim2.fromScale(0.8, 0.1),
				AnchorPoint: new Vector2(0.5, 0),
				Position: UDim2.fromScale(0.5, 0.775),
				Text: "Purchase Item",
				Font: Enum.Font.GothamBold,
				BackgroundColor3: derive(() => theme().Colors.Primary.Dark()),
				Activated: () => props.onPurchase(),
			}),

			create("TextLabel")({
				Name: "PurchaseStatus",
				AnchorPoint: new Vector2(0.5, 0),
				Position: UDim2.fromScale(0.5, 0.9),
				Size: UDim2.fromScale(0.95, 0.0725),
				BackgroundTransparency: 1,
				Text: derive(() => props.purchaseStatus()),
				TextColor3: derive(() => props.purchaseStatusColor()),
				TextWrapped: true,
				TextScaled: true,
				Font: Enum.Font.GothamBold,
				TextXAlignment: Enum.TextXAlignment.Center,
				TextYAlignment: Enum.TextYAlignment.Center,
				TextTransparency: derive(() => 1 - statusAlpha()),
			}),
		],
	});
}
