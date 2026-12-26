/*
[=[
	@class UI
    @author santi-luly1
    @description UI manager for client
]=]
*/

/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
// Roblox services
import { Players } from "@rbxts/services";

// Packages
import { Controller, OnInit, OnStart } from "@flamework/core";
import { create, root, source } from "@rbxts/vide";
import { Trove } from "@rbxts/trove";

// Types
// TODO: dirty
export interface MapData {
	Name: string;
	Thumbnail: string;
}
import type { ItemData } from "../ItemController/types";

// Networking
import ItemServiceNetwork from "shared/networking/ItemServiceNetwork";
import PlayerDataNet from "shared/networking/PlayerDataNetwork";
import VotingServiceNet from "shared/networking/VotingServiceNetwork";

// Local utilities

// Controllers

// UI components
import { Themes, Theme } from "client/controllers/UIController/Themes";
import { MainScreen } from "./screens/MainScreen";

/*
--------------------------------------------------------------------
--- Variables
--------------------------------------------------------------------
*/
const player = Players.LocalPlayer;

const NO_MAPS: MapData[] = [];
const NO_VOTES = new Map<string, number>();

/*
--------------------------------------------------------------------
--- Module
--------------------------------------------------------------------
*/
@Controller()
export default class UIController implements OnInit, OnStart {
	/*
		runtime fields
	*/
	private trove = new Trove();

	private pointsCount = source(0);
	private survivalsCount = source(0);
	private selectedItem = source("Tooltip");
	private purchaseStatus = source("");
	private purchaseStatusColor = source(Color3.fromRGB(255, 255, 255));
	private shopEnabled = source(false);
	private currentTheme = source<Theme>(Themes.ColdDawn);
	private mapOptions = source<MapData[]>(NO_MAPS);
	private votes = source<Map<string, number>>(NO_VOTES);
	private votingTimer = source(0);
	private votingWinner = source(""); // "" means no winner yet
	private votingVisible = source(false);

	private votingSession = 0; // incremented on every VotingStarted, used to ignore stale timers and hide callbacks
	private isPurchasing = false;

	/*
	--------------------------------------------------------------------
	--- Init / Start
	--------------------------------------------------------------------
	*/
	public onInit() {
		this.trove.add(
			Players.PlayerRemoving.Connect((plr) => {
				if (plr === player) this.Stop();
			}),
		);

		this.trove.add(
			VotingServiceNet.Client.Get("VotingStarted").Connect((mapOptions, duration) => {
				this.votingSession += 1;
				const session = this.votingSession;

				this.mapOptions(mapOptions);
				this.votes(NO_VOTES);
				this.votingTimer(duration);
				this.votingWinner("");
				this.votingVisible(true);

				task.spawn(() => {
					let remaining = duration;
					while (
						remaining > 0 &&
						session === this.votingSession &&
						this.votingVisible() &&
						this.votingWinner() === ""
					) {
						task.wait(1);
						if (session !== this.votingSession) return;

						remaining -= 1;
						this.votingTimer(remaining);
					}
				});
			}),
		);

		this.trove.add(VotingServiceNet.Client.Get("VoteUpdated").Connect((_, allVotes) => this.votes(allVotes)));

		this.trove.add(
			VotingServiceNet.Client.Get("VotingEnded").Connect((winningMap) => {
				const session = this.votingSession;

				this.votingWinner(winningMap);
				task.delay(3, () => {
					if (session === this.votingSession) this.votingVisible(false);
				});
			}),
		);

		this.trove.add(PlayerDataNet.Client.Get("PointsChanged").Connect((newValue) => this.pointsCount(newValue)));

		this.trove.add(
			PlayerDataNet.Client.Get("SurvivalsChanged").Connect((newValue) => this.survivalsCount(newValue)),
		);
	}

	public onStart() {
		this.SetTheme(Themes.ColdDawn);

		const playerGui = player.WaitForChild("PlayerGui");
		const items = ItemServiceNetwork.Client.Get("GetAvailableItems").CallServerAsync().expect();

		const [dispose] = root((disposeRoot) => {
			const screenGui = create("ScreenGui")({
				Name: "UI",
				Parent: playerGui,
				[1]: this.buildContent(items),
			});

			this.trove.add(screenGui);

			return disposeRoot;
		});

		this.trove.add(dispose);
	}

	/*
	--------------------------------------------------------------------
	--- Private Methods
	--------------------------------------------------------------------
	*/
	private onSelectItem(itemName: string) {
		const theme = this.currentTheme();
		this.selectedItem(itemName);
		this.purchaseStatus("");
		this.purchaseStatusColor(theme.Colors.Primary.Main());
	}

	private async handlePurchase() {
		if (this.isPurchasing) return;
		this.isPurchasing = true;

		const theme = this.currentTheme();
		this.purchaseStatus("Purchasing...");
		this.purchaseStatusColor(theme.Colors.Primary.Main());

		let text: string;
		try {
			const status = await ItemServiceNetwork.Client.Get("PurchaseItem").CallServerAsync(this.selectedItem());
			text = tostring(status);
		} catch {
			text = "Purchase failed";
		}

		this.isPurchasing = false;
		this.purchaseStatus(text);

		if (text.lower().find("success")) this.purchaseStatusColor(theme.Colors.Success.Main());
		else this.purchaseStatusColor(theme.Colors.Error.Main());
	}

	private buildContent(items: ItemData[]) {
		return MainScreen({
			items,
			theme: () => this.currentTheme(),
			shopEnabled: this.shopEnabled,
			selectedItem: this.selectedItem,
			purchaseStatus: this.purchaseStatus,
			purchaseStatusColor: this.purchaseStatusColor,
			pointsCount: this.pointsCount,
			survivalsCount: this.survivalsCount,
			onSelectItem: (itemName: string) => this.onSelectItem(itemName),
			onPurchase: () => void this.handlePurchase(),
			onSoundToggle: () => print("MAKE AUDIO WORK"),
			mapOptions: this.mapOptions,
			votes: this.votes,
			votingTimer: this.votingTimer,
			votingWinner: this.votingWinner,
			votingVisible: this.votingVisible,
			onVote: (mapName: string) => void VotingServiceNet.Client.Get("CastVote").SendToServer(mapName),
		});
	}

	/*
	--------------------------------------------------------------------
	--- Public API
	--------------------------------------------------------------------
	*/
	public SetTheme(theme: Theme) {
		this.currentTheme(theme);
	}

	public Stop() {
		this.trove.destroy();
	}
}
