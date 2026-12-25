// /*
// [=[
// 	@class UI
//     @author santi-luly1
//     @description UI manager for client
// ]=]
// */

// /*
// --------------------------------------------------------------------
// --- Dependencies
// --------------------------------------------------------------------
// */
// // Roblox services
// import { Players } from "@rbxts/services";

// // Packages
// import { Controller, OnInit, OnStart } from "@flamework/core";
// import Fusion from "@rbxts/fusion";
// import { Trove } from "@rbxts/trove";
// import OnyxUI from "@rbxts/onyx-ui";

// // Types
// import * as Types from "client/types/UITypes";

// // Networking
// import ItemServiceNet from "shared/networking/ItemServiceNetwork";
// import PlayerDataNet from "shared/networking/PlayerDataNetwork";
// import VotingServiceNet from "shared/networking/VotingServiceNetwork";

// // Local utilities

// // Controllers

// // UI components
// import MapVotingFrame from "client/UI/Components/MapVotingFrame";
// import ShopContainer from "client/UI/Components/ShopContainer";
// import ShopFrame from "client/UI/Components/ShopFrame";
// import ShopToggleButton from "client/UI/Components/ShopToggleButton";
// import Themes from "client/UI/Themes";

// /*
// --------------------------------------------------------------------
// --- Variables
// --------------------------------------------------------------------
// */
// const Components = OnyxUI.Components;
// const scoped = Fusion.scoped;
// const peek = Fusion.peek;
// const Children = Fusion.Children;

// const player = Players.LocalPlayer;

// const NO_MAPS: Types.MapData[] = [];
// const NO_VOTES: { [mapName: string]: number } = {};

// /*
// --------------------------------------------------------------------
// --- Module
// --------------------------------------------------------------------
// */

// @Controller()
// export default class UI implements OnInit, OnStart {
// 	/*
// 		runtime fields
// 	*/
// 	private trove = new Trove();
// 	private scope = scoped(Fusion, Components);

// 	private pointsCount = this.scope.Value(0);
// 	private survivalsCount = this.scope.Value(0);
// 	private selectedItem = this.scope.Value("Tooltip");
// 	private purchaseStatus = this.scope.Value("");
// 	private purchaseStatusColor = this.scope.Value(Color3.fromRGB(255, 255, 255));
// 	private shopEnabled = this.scope.Value(false);
// 	private currentTheme = this.scope.Value(Themes.ColdDawn);
// 	private mapOptions = this.scope.Value(NO_MAPS);
// 	private votes = this.scope.Value(NO_VOTES);
// 	private votingTimer = this.scope.Value(0);
// 	private votingWinner = this.scope.Value(""); // "" means no winner yet
// 	private votingVisible = this.scope.Value(false);

// 	private votingSession = 0; // incremented on every VotingStarted, used to ignore stale timers and hide callbacks
// 	private isPurchasing = false;

// 	/*
// 	--------------------------------------------------------------------
// 	--- Init / Start
// 	--------------------------------------------------------------------
// 	*/
// 	public onInit() {
// 		this.trove.add(
// 			Players.PlayerRemoving.Connect((plr) => {
// 				if (plr === player) this.Stop();
// 			}),
// 		);

// 		this.trove.add(
// 			VotingServiceNet.Client.Get("VotingStarted").Connect((mapOptions, duration) => {
// 				this.votingSession += 1;
// 				const session = this.votingSession;

// 				this.mapOptions.set(mapOptions);
// 				this.votes.set(NO_VOTES);
// 				this.votingTimer.set(duration);
// 				this.votingWinner.set("");
// 				this.votingVisible.set(true);

// 				task.spawn(() => {
// 					let remaining = duration;
// 					while (
// 						remaining > 0 &&
// 						session === this.votingSession &&
// 						peek(this.votingVisible) &&
// 						peek(this.votingWinner) === ""
// 					) {
// 						task.wait(1);
// 						if (session !== this.votingSession) return;

// 						remaining -= 1;
// 						this.votingTimer.set(remaining);
// 					}
// 				});
// 			}),
// 		);

// 		this.trove.add(
// 			VotingServiceNet.Client.Get("VoteUpdated").Connect((_first, _second, allVotes) => {
// 				this.votes.set(allVotes);
// 			}),
// 		);

// 		this.trove.add(
// 			VotingServiceNet.Client.Get("VotingEnded").Connect((winningMap) => {
// 				const session = this.votingSession;

// 				this.votingWinner.set(winningMap);
// 				task.delay(3, () => {
// 					if (session === this.votingSession) this.votingVisible.set(false);
// 				});
// 			}),
// 		);

// 		this.trove.add(
// 			PlayerDataNet.Client.Get("PointsChanged").Connect((newValue) => {
// 				this.pointsCount.set(newValue);
// 			}),
// 		);

// 		this.trove.add(
// 			PlayerDataNet.Client.Get("SurvivalsChanged").Connect((newValue) => {
// 				this.survivalsCount.set(newValue);
// 			}),
// 		);
// 	}

// 	public onStart() {
// 		this.SetTheme(Themes.ColdDawn);
// 		this.trove.add(() => {
// 			this.scope.doCleanup();
// 		});

// 		const playerGui = player.WaitForChild("PlayerGui");

// 		const screenGui = this.scope.New("ScreenGui")({
// 			Name: "UI",
// 			Parent: playerGui,
// 			[Children]: [this.buildContent()],
// 		});

// 		this.trove.add(screenGui);
// 	}

// 	/*
// 	--------------------------------------------------------------------
// 	--- Private Methods
// 	--------------------------------------------------------------------
// 	*/
// 	private onSelectItem(itemName: string) {
// 		const theme = peek(this.currentTheme);
// 		this.selectedItem.set(itemName);
// 		this.purchaseStatus.set("");
// 		this.purchaseStatusColor.set(peek(theme.Colors.Primary.Main));
// 	}

// 	private async handlePurchase() {
// 		if (this.isPurchasing) return;
// 		this.isPurchasing = true;

// 		const theme = peek(this.currentTheme);
// 		this.purchaseStatus.set("Purchasing...");
// 		this.purchaseStatusColor.set(peek(theme.Colors.Primary.Main));

// 		let text: string;
// 		try {
// 			const status = await ItemServiceNet.Client.Get("PurchaseItem").CallServerAsync(peek(this.selectedItem));
// 			text = tostring(status);
// 		} catch {
// 			text = "Purchase failed";
// 		}

// 		this.isPurchasing = false;
// 		this.purchaseStatus.set(text);

// 		if (text.lower().includes("success")) {
// 			this.purchaseStatusColor.set(peek(theme.Colors.Success.Main));
// 		} else {
// 			this.purchaseStatusColor.set(peek(theme.Colors.Error.Main));
// 		}
// 	}

// 	private buildContent() {
// 		const shopFrame = ShopFrame({
// 			scope: this.scope,
// 			theme: this.currentTheme,
// 			itemControllerNet: ItemServiceNet,
// 			selectedItem: this.selectedItem,
// 			survivalsCount: this.survivalsCount,
// 			pointsCount: this.pointsCount,
// 			purchaseStatus: this.purchaseStatus,
// 			purchaseStatusColor: this.purchaseStatusColor,
// 			onSelect: (itemName: string) => {
// 				this.onSelectItem(itemName);
// 			},
// 			onPurchase: () => {
// 				void this.handlePurchase();
// 			},
// 		});

// 		return this.scope.Frame({
// 			Name: "MainContainer",
// 			Size: UDim2.fromScale(1, 1),
// 			Position: UDim2.fromScale(0, 0),

// 			[Children]: [
// 				ShopToggleButton({
// 					scope: this.scope,
// 					theme: this.currentTheme,
// 					shopEnabled: this.shopEnabled,
// 					onToggle: () => {
// 						this.shopEnabled.set(!peek(this.shopEnabled));
// 					},
// 				}),
// 				ShopContainer({
// 					scope: this.scope,
// 					theme: this.currentTheme,
// 					visible: this.shopEnabled,
// 					onClose: () => {
// 						this.shopEnabled.set(false);
// 					},
// 					onSoundToggle: () => {
// 						print("MAKE AUDIO WORK");
// 					},
// 					shopFrameElement: shopFrame,
// 				}),
// 				MapVotingFrame({
// 					scope: this.scope,
// 					theme: this.currentTheme,
// 					visible: this.votingVisible,
// 					mapOptions: this.mapOptions,
// 					votes: this.votes,
// 					timer: this.votingTimer,
// 					winner: this.votingWinner,
// 					onVote: (mapName: string) => {
// 						void VotingServiceNet.Client.Get("CastVote").CallServerAsync(mapName);
// 					},
// 					onClose: () => {
// 						this.votingVisible.set(false);
// 					},
// 				}),
// 			],
// 		});
// 	}

// 	/*
// 	--------------------------------------------------------------------
// 	--- Public API
// 	--------------------------------------------------------------------
// 	*/
// 	public SetTheme(theme: Types.FusionTheme) {
// 		this.currentTheme.set(theme);
// 	}

// 	public SetThemeByName(themeName: keyof typeof Themes) {
// 		this.SetTheme(Themes[themeName]);
// 	}

// 	public Stop() {
// 		this.trove.destroy();
// 	}
// }
