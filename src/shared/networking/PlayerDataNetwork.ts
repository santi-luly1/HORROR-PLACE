/*
[=[
	@class PlayerDataNetwork
    @author santi-luly1
    @description Networking for the PlayerDataService module.
]=]
*/

/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
import Net, { Definitions } from "@rbxts/net";

export = Net.CreateDefinitions({
	SurvivalsChanged: Definitions.ServerToClientEvent<[newValue: number]>(),
	PointsChanged: Definitions.ServerToClientEvent<[newValue: number]>(),
});
