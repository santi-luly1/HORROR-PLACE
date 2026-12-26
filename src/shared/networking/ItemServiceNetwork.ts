/*
[=[
	@class ItemServiceNetwork
    @author santi-luly1
    @description Networking for the ItemService module
]=]
*/

/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
import Net, { Definitions } from "@rbxts/net";
import type { ItemData } from "server/services/ItemService/types";

export = Net.CreateDefinitions({
	PurchaseItem: Definitions.ServerAsyncFunction<(itemName: string) => string>(),
	GetAvailableItems: Definitions.ServerAsyncFunction<() => ItemData[]>(),
	GetItemData: Definitions.ServerAsyncFunction<(itemName: string) => ItemData | undefined>(),
	ItemGranted: Definitions.ServerToClientEvent<[item: Tool]>(),
});
