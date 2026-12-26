/*
[=[
	@class VotingServiceNetwork
    @author santi-luly1
    @description Networking for the VotingService module.
]=]
*/

/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
import Net, { Definitions } from "@rbxts/net";

// TODO: this is dirty
interface MapData {
	Name: string;
	Thumbnail: string;
}

export = Net.CreateDefinitions({
	CastVote: Definitions.ClientToServerEvent<[mapName: string]>(),
	GetMapOptions: Definitions.ServerAsyncFunction(),
	VotingStarted: Definitions.ServerToClientEvent<[mapOptions: MapData[], duration: number]>(), // "mapOptions" should be MapData[], but dunno how to bring it here rn.
	VotingEnded: Definitions.ServerToClientEvent<[winnerMap: string]>(),
	VoteUpdated: Definitions.ServerToClientEvent<[mapName: string, currentVotes: Map<string, number>]>(),
});
