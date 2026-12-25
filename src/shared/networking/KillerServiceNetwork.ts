/*
[=[
	@class KillerServiceNetwork
    @author santi-luly1
    @description Networking for the KillerService module.
]=]
*/

/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
import Net, { Definitions } from "@rbxts/net";

export = Net.CreateDefinitions({
	GetKillersName: Definitions.ServerAsyncFunction<(includeSpecial?: boolean) => string[]>(),
});
