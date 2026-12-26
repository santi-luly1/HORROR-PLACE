import { create } from "@rbxts/vide";
import { Theme } from "client/controllers/UIController/Themes";
import { MapData } from "../..";

export type MapButtonProps = {
	mapData: MapData;
	winner: () => string;
	votes: () => Map<string, number>;
	theme: () => Theme;
	onVote: (name: string) => void;
};

export function MapSelection(props: MapButtonProps): Frame {
	const name = props.mapData.Name;
	const theme = () => props.theme();

	const isWinner = () => props.winner() === name;
	const voteCount = () => props.votes().get(name) ?? 0;

	return create("Frame")({
		Name: name,
		Size: UDim2.fromScale(0.3, 0.5),
		BackgroundColor3: () => (isWinner() ? theme().Colors.Success.Main() : theme().Colors.Background.Main()),

		[1]: create("UICorner")({
			CornerRadius: new UDim(0, 8),
		}),
		[2]: create("ImageButton")({
			Name: "Thumbnail",
			Size: new UDim2(1, -20, 0, 150),
			Position: UDim2.fromOffset(10, 10),
			BackgroundColor3: () => theme().Colors.Secondary.Main(),
			Image: props.mapData.Thumbnail,
			Activated: () => props.onVote(name),

			[1]: create("UICorner")({
				CornerRadius: new UDim(0, 6),
			}),
		}),
		[3]: create("TextLabel")({
			Name: "MapName",
			Size: UDim2.fromScale(1, 0.05),
			Position: UDim2.fromOffset(10, 170),
			BackgroundTransparency: 1,
			Text: name,
			TextColor3: () => theme().Colors.Text.Main(),
			Font: Enum.Font.GothamBold,
			TextSize: 20,
		}),
		[4]: create("TextLabel")({
			Name: "VoteCount",
			Size: new UDim2(1, -20, 0, 30),
			Position: UDim2.fromOffset(10, 210),
			BackgroundTransparency: 1,
			Text: () => {
				const count = voteCount();
				return `${count} vote${count === 1 ? "" : "s"}`;
			},
			TextColor3: () => theme().Colors.Neutral.Main(),
			Font: Enum.Font.Gotham,
			TextSize: 16,
		}),
	});
}
