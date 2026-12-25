// import { create, indexes } from "@rbxts/vide";

// const COLORS = {
// 	BaseDark: Color3.fromRGB(30, 30, 36),
// 	BaseMain: Color3.fromRGB(45, 45, 54),
// 	Primary: Color3.fromRGB(235, 235, 245),
// 	Success: Color3.fromRGB(46, 160, 90),
// 	SuccessDark: Color3.fromRGB(30, 110, 60),
// 	Warning: Color3.fromRGB(245, 185, 60),
// 	Neutral: Color3.fromRGB(170, 170, 180),
// };

// export interface MapData {
// 	Name: string;
// 	Thumbnail: string;
// }

// export interface Props {
// 	visible: () => boolean;
// 	mapOptions: () => MapData[];
// 	votes: () => Record<string, number>;
// 	timer: () => number;
// 	winner: () => string | undefined;
// 	onVote: (mapName: string) => void;
// 	onClose: () => void;
// }

// export default function MapVotingFrame(props: Props): Frame { // TODO: anims
// 	const createMapButton = (getMapData: () => MapData): Frame => {
// 		const getName = (): string => getMapData().Name;

// 		const getVoteCount = (): number => props.votes()[getName()] ?? 0;

// 		const isWinner = (): boolean => props.winner() === getName();

// 		return create("Frame")({
// 			Name: getName(),
// 			Size: UDim2.fromScale(0.3, 0.5),
// 			BackgroundColor3: () => (isWinner() ? COLORS.SuccessDark : COLORS.BaseDark),
// 		})([
// 			create("UICorner")({
// 				CornerRadius: new UDim(0, 8),
// 			})(),
// 			create("ImageButton")({
// 				Name: "Thumbnail",
// 				Size: new UDim2(1, -20, 0, 150),
// 				Position: UDim2.fromOffset(10, 10),
// 				BackgroundColor3: COLORS.BaseMain,
// 				Image: () => getMapData().Thumbnail,
// 				Activated: () => props.onVote(getName()),
// 			})([
// 				create("UICorner")({
// 					CornerRadius: new UDim(0, 6),
// 				})(),
// 			]),
// 			create("TextLabel")({
// 				Name: "MapName",
// 				Size: UDim2.fromScale(1, 0.05),
// 				Position: UDim2.fromOffset(10, 170),
// 				BackgroundTransparency: 1,
// 				Text: getName,
// 				TextColor3: COLORS.Primary,
// 				Font: Enum.Font.GothamBold,
// 				TextSize: 20,
// 			})(),
// 			create("TextLabel")({
// 				Name: "VoteCount",
// 				Size: new UDim2(1, -20, 0, 30),
// 				Position: UDim2.fromOffset(10, 210),
// 				BackgroundTransparency: 1,
// 				Text: () => {
// 					const count = getVoteCount();
// 					return `${count} vote${count === 1 ? "" : "s"}`;
// 				},
// 				TextColor3: COLORS.Neutral,
// 				Font: Enum.Font.Gotham,
// 				TextSize: 16,
// 			})(),
// 		]) as Frame;
// 	};

// 	const mapButtonsContainer = create("Frame")({
// 		Name: "MapButtonsContainer",
// 		Size: new UDim2(1, -40, 1, -110),
// 		Position: UDim2.fromOffset(20, 100),
// 		BackgroundTransparency: 1,
// 		Visible: () => props.winner() === undefined,
// 	})([
// 		create("UIListLayout")({
// 			FillDirection: Enum.FillDirection.Horizontal,
// 			HorizontalAlignment: Enum.HorizontalAlignment.Center,
// 			VerticalAlignment: Enum.VerticalAlignment.Center,
// 			Padding: new UDim(0, 20),
// 		})(),
// 		indexes(props.mapOptions, (getMapData) => createMapButton(getMapData)),
// 	]) as Frame;

// 	return create("Frame")({
// 		Name: "MapVotingFrame",
// 		Visible: props.visible,
// 		BackgroundColor3: COLORS.BaseDark,
// 		BackgroundTransparency: 0.1,
// 		Size: UDim2.fromScale(0.6, 0.5),
// 		AnchorPoint: new Vector2(0.5, 0.5),
// 		Position: UDim2.fromScale(0.5, 0.5),
// 	})([
// 		create("UICorner")({
// 			CornerRadius: new UDim(0, 12),
// 		})(),
// 		create("TextLabel")({
// 			Name: "Title",
// 			Size: new UDim2(1, 0, 0, 50),
// 			AnchorPoint: new Vector2(0.5, 0),
// 			Position: UDim2.fromScale(0.5, 0),
// 			BackgroundTransparency: 1,
// 			Text: "VOTE FOR NEXT MAP",
// 			TextColor3: COLORS.Primary,
// 			Font: Enum.Font.GothamBold,
// 			TextSize: 28,
// 		})(),
// 		create("TextLabel")({
// 			Name: "Timer",
// 			Size: new UDim2(1, 0, 0, 30),
// 			AnchorPoint: new Vector2(0.5, 0),
// 			Position: UDim2.fromScale(0.5, 0.075),
// 			BackgroundTransparency: 1,
// 			Text: () => `${props.timer()}s`,
// 			TextColor3: COLORS.Warning,
// 			Font: Enum.Font.GothamBold,
// 			TextSize: 24,
// 		})(),
// 		create("Frame")({
// 			Name: "WinnerDisplay",
// 			Size: UDim2.fromScale(1, 0.6),
// 			Position: UDim2.fromScale(0, 0.4),
// 			BackgroundTransparency: 1,
// 			Visible: () => props.winner() !== undefined,
// 		})([
// 			create("TextLabel")({
// 				Name: "WinnerText",
// 				Size: UDim2.fromScale(1, 1),
// 				BackgroundTransparency: 1,
// 				Text: () => {
// 					const win = props.winner();
// 					return win !== undefined ? `WINNER:\n${win}` : "";
// 				},
// 				TextColor3: COLORS.Success,
// 				Font: Enum.Font.GothamBold,
// 				TextSize: 32,
// 			})(),
// 		]),
// 		mapButtonsContainer,
// 	]) as Frame;
// }
