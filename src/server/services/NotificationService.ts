/*
[=[
	@class NotificationService
    @author santi-luly1
    @description Notifications handler for the client from the server.
]=]
*/

/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
// Roblox services

// Packages
import { Service, OnInit, OnStart } from "@flamework/core";
import BannerNotify from "@rbxts/banner-notify";
import { Players } from "@rbxts/services";

// Types

// Networking

// Local utilities

// Services

/*
--------------------------------------------------------------------
--- Module
--------------------------------------------------------------------
*/

@Service()
export default class NotificationService implements OnStart {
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
		BannerNotify.InitServer();
		Players.PlayerAdded.Connect((p) => this.send(p, "test", "test", 5));
		this.sendAll("test", "test", 5);

		task.wait(10);

		this.sendAll("test", "test", 5);
		this.sendAll("test2", "test", 5);
	}

	/*
	--------------------------------------------------------------------
	--- Private Methods
	--------------------------------------------------------------------
	*/

	private notify(player: Player, header: string, message: string, duration = 5, icon = "rbxassetid://11326670020") {
		BannerNotify.Notify({
			player,
			header,
			message,
			duration,
			icon,
		});
	}

	/*
	--------------------------------------------------------------------
	--- Public API
	--------------------------------------------------------------------
	*/

	public send(player: Player, header: string, message: string, duration = 5, icon?: string) {
		this.notify(player, header, message, duration, icon);
	}

	public sendAll(header: string, message: string, duration = 5, icon?: string) {
		for (const player of Players.GetPlayers()) {
			this.notify(player, header, message, duration, icon);
		}
	}

	public info(player: Player, header: string, message: string) {
		this.notify(player, header, message);
	}

	public success(player: Player, header: string, message: string) {
		this.notify(player, header, message);
	}

	public warning(player: Player, header: string, message: string) {
		this.notify(player, header, message, 8);
	}

	public error(player: Player, header: string, message: string) {
		this.notify(player, header, message, 6);
	}
}
