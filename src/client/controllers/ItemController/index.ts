/*
[=[
	@class ItemController
    @author santi-luly1
    @description Mainly to recive tools from the server, so we can handle the client side
]=]
*/

/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
// Roblox services

// Packages
import { Controller, OnInit, OnStart } from "@flamework/core";
import { Trove } from "@rbxts/trove";

// Types
import * as Types from "client/controllers/ItemController/types";

// Networking
import ItemNetworking from "shared/networking/ItemServiceNetwork";

// Local utilities

// Services

/*
--------------------------------------------------------------------
--- Module
--------------------------------------------------------------------
*/

@Controller()
export default class ItemController implements OnInit, OnStart {
	/*
		runtime fields
	*/
	private listeners = new Map<string, Types.ItemListener>();
	private troves = new Map<Tool, Trove>();

	/*
	--------------------------------------------------------------------
	--- Variables
	--------------------------------------------------------------------
	*/

	public constructor() {}

	/*
	--------------------------------------------------------------------
	--- Init / Start
	--------------------------------------------------------------------
	*/
	public onInit() {
		for (const module of script.WaitForChild("items", 5)!.GetChildren()) {
			if (module.Name === "Default") continue;

			this.listeners.set(module.Name, require(module as ModuleScript) as Types.ItemListener);
		}

		ItemNetworking.Client.Get("ItemGranted").Connect((tool: Tool) => {
			const listenerClass = this.listeners.get(tool.Name);

			if (!listenerClass) return; // we don't really want a "default" for the client.

			// clean up any previous trove if the same tool is granted again
			this.cleanup(tool);

			const trove = new Trove();
			listenerClass(tool, trove);

			this.troves.set(tool, trove);

			tool.Destroying.Once(() => this.cleanup(tool));
		});
	}

	public onStart() {}

	/*
	--------------------------------------------------------------------
	--- Private Methods
	--------------------------------------------------------------------
	*/
	private cleanup(tool: Tool) {
		const trove = this.troves.get(tool);
		if (trove) {
			trove.destroy();
			this.troves.delete(tool);
		}
	}

	/*
	--------------------------------------------------------------------
	--- Public API
	--------------------------------------------------------------------
	*/
}
