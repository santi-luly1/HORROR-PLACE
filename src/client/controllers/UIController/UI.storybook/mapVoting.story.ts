import { create, root, source } from "@rbxts/vide";
import { Themes } from "client/controllers/UIController/Themes";
import { MapVotingFrame } from "client/controllers/UIController/screens/voting/MapVotingFrame";
import { MAPS } from "client/controllers/UIController/UI.storybook/mockData";

export = (target: GuiBase) => {
	let dispose: (() => void) | undefined;

	const theme = source(Themes.ColdDawn);
	const mapOptions = source(MAPS);
	const votes = source(new Map<string, number>());
	const votingTimer = source(15);
	const votingWinner = source("");
	const votingVisible = source(true);

	root((disposeRoot) => {
		dispose = disposeRoot;

		create("Frame")({
			Name: "MapVotingStory",
			Parent: target,
			Size: UDim2.fromScale(1, 1),
			BackgroundTransparency: 1,

			[1]: MapVotingFrame({
				theme: () => theme(),
				visible: votingVisible,
				mapOptions,
				votes,
				timer: votingTimer,
				winner: votingWinner,
				onVote: (mapName: string) => {
					const nextVotes = new Map<string, number>();
					for (const [name, count] of votes()) nextVotes.set(name, count);
					nextVotes.set(mapName, (nextVotes.get(mapName) ?? 0) + 1);
					votes(nextVotes);
				},

				onClose: () => votingVisible(false),
			}),
		});
	});

	return () => dispose?.();
};
