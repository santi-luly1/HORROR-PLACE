/*
[=[
	@class NotificationController
    @author santi-luly1
    @description Notifications handler for the client.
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
import BannerNotify from "@rbxts/banner-notify";

// Types

// Networking

// Local utilities

// Controllers

/*
--------------------------------------------------------------------
--- Module
--------------------------------------------------------------------
*/

@Controller()
export default class NotificationController implements OnStart {
	/*
		runtime fields
	*/

	/*
	--------------------------------------------------------------------
	--- Variables
	--------------------------------------------------------------------
	*/

	/*
	--------------------------------------------------------------------
	--- Init / Start
	--------------------------------------------------------------------
	*/

	public onStart() {
		BannerNotify.InitClient();
	}

	/*
	--------------------------------------------------------------------
	--- Private Methods
	--------------------------------------------------------------------
	*/

	/*
	--------------------------------------------------------------------
	--- Public API
	--------------------------------------------------------------------
	*/
}
