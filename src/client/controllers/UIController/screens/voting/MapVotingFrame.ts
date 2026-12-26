import { create, values } from "@rbxts/vide";
import type { Theme } from "client/controllers/UIController/Themes";
import { MapSelection } from "client/controllers/UIController/components/voting/MapSelection";
import { MapData } from "../..";

export interface Props {
	theme: () => Theme;
	visible: () => boolean;
	mapOptions: () => MapData[];
	votes: () => Map<string, number>;
	timer: () => number;
	winner: () => string; // "" means no winner yet
	onVote: (mapName: string) => void;
	onClose: () => void;
}

export function MapVotingFrame(props: Props): Frame {
	// TODO: anims
	const theme = () => props.theme();

	const mapButtonsContainer = create("Frame")({
		Name: "MapButtonsContainer",
		Size: new UDim2(1, -40, 1, -110),
		Position: UDim2.fromOffset(20, 100),
		BackgroundTransparency: 1,
		Visible: () => props.winner() === "",

		[1]: create("UIListLayout")({
			FillDirection: Enum.FillDirection.Horizontal,
			HorizontalAlignment: Enum.HorizontalAlignment.Center,
			VerticalAlignment: Enum.VerticalAlignment.Center,
			Padding: new UDim(0, 20),
		}),
		[2]: values(props.mapOptions, (mapData) =>
			MapSelection({
				mapData,
				winner: props.winner,
				votes: props.votes,
				theme: props.theme,
				onVote: props.onVote,
			}),
		),
	});

	return create("Frame")({
		Name: "MapVotingFrame",
		Visible: () => props.visible(),
		BackgroundColor3: () => theme().Colors.Background.Main(),
		BackgroundTransparency: 0.1,
		Size: UDim2.fromScale(0.6, 0.5),
		AnchorPoint: new Vector2(0.5, 0.5),
		Position: UDim2.fromScale(0.5, 0.5),

		[1]: create("UICorner")({
			CornerRadius: new UDim(0, 12),
		}),
		[2]: create("TextLabel")({
			Name: "Title",
			Size: new UDim2(1, 0, 0, 50),
			AnchorPoint: new Vector2(0.5, 0),
			Position: UDim2.fromScale(0.5, 0),
			BackgroundTransparency: 1,
			Text: "VOTE FOR NEXT MAP",
			TextColor3: () => theme().Colors.Text.Main(),
			Font: Enum.Font.GothamBold,
			TextSize: 28,
		}),
		[3]: create("TextLabel")({
			Name: "Timer",
			Size: new UDim2(1, 0, 0, 30),
			AnchorPoint: new Vector2(0.5, 0),
			Position: UDim2.fromScale(0.5, 0.075),
			BackgroundTransparency: 1,
			Text: () => `${props.timer()}s`,
			TextColor3: () => theme().Colors.Warning.Main(),
			Font: Enum.Font.GothamBold,
			TextSize: 24,
		}),
		[4]: create("Frame")({
			Name: "WinnerDisplay",
			Size: UDim2.fromScale(1, 0.6),
			Position: UDim2.fromScale(0, 0.4),
			BackgroundTransparency: 1,
			Visible: () => props.winner() !== "",

			[1]: create("TextLabel")({
				Name: "WinnerText",
				Size: UDim2.fromScale(1, 1),
				BackgroundTransparency: 1,
				Text: () => {
					const win = props.winner();
					return win !== "" ? `WINNER:\n${win}` : "";
				},
				TextColor3: () => theme().Colors.Success.Main(),
				Font: Enum.Font.GothamBold,
				TextSize: 32,
			}),
		}),
		[5]: mapButtonsContainer,
	});
}
