/*
[=[
    @class ItemService
    @author santi-luly1
    @description Server-side item manager for players.
]=]
*/

/*
--------------------------------------------------------------------
--- Dependencies
--------------------------------------------------------------------
*/
// Roblox services
import { Players, RunService, ServerStorage, Workspace } from "@rbxts/services";

// Packages
import { Service, OnInit, OnStart } from "@flamework/core";
import { Components } from "@flamework/components";
import { t } from "@rbxts/t";
import { Trove } from "@rbxts/trove";
import { debug, info, warn } from "@rbxts/logger";
import Promise from "@rbxts-js/roblox-lua-promise";
import Signal from "@rbxts/signal";

// Types
import * as Types from "server/services/ItemService/types";

// Networking
import Networking from "shared/networking/ItemServiceNetwork";

// Local utilities

// Services
import PlayerDataService from "server/services/PlayerDataService";

// Components
import { ItemComponent } from "server/components/ItemComponent";

/*
--------------------------------------------------------------------
--- Module
--------------------------------------------------------------------
*/

@Service()
export default class ItemServiceClass implements OnInit, OnStart {
	/*
		runtime fields
	*/
	private activeItems = new Map<Tool, Types.ActiveItem>();
	private purchasesInProgress = new Set<Player>();
	private loadedProfiles = new Set<Player>();
	private pendingStarterGrant = new Set<Player>();

	private readonly StoryMode = !RunService.IsRunning(); // when using storybooks toggle this to wether simulare a sucessful purchase or not

	private ItemsFolder = ServerStorage.WaitForChild("Items", 30) as Folder | undefined;
	private purchaseCheck = t.strictArray(t.instanceOf("Player"), t.string);

	public ItemPurchased = new Signal<(player: Player, itemName: string) => void>();
	public ItemEquipped = new Signal<(player: Player, itemName: string) => void>();

	/*
	--------------------------------------------------------------------
	--- Variables
	--------------------------------------------------------------------
	*/

	/*
	--------------------------------------------------------------------
	--- Helpers
	--------------------------------------------------------------------
	*/
	private getItemData(itemName: string): Types.ItemData | undefined {
		if (!this.ItemsFolder) return undefined;

		const item = this.ItemsFolder.FindFirstChild(itemName) as Tool;
		if (!item) return undefined;

		return {
			Name: item.Name,
			Price: (item.GetAttribute("Price") as number | undefined) ?? 0,
			TextureId: item.TextureId !== "" ? item.TextureId : "rbxassetid://13239978994", // PLACE HOLDER ID
		};
	}

	private getContainer(player: Player, name: string): Instance {
		const container = player.WaitForChild(name, 5);
		if (!container) throw `${name} not ready for ${player.Name}`;

		return container;
	}

	private grantStarterItem(player: Player) {
		debug(`[${script.Name}] ProfileLoaded: ${player.Name} -> purchasing starter flashlight`);
		// starter flashlight
		this.PurchaseItem(player, "Flashlight").catch((e) =>
			warn(`[${script.Name}] Starter flashlight failed: ${player.Name} / ${tostring(e)}`),
		);
	}

	/*
	--------------------------------------------------------------------
	--- Constructor
	--------------------------------------------------------------------
	*/
	constructor(
		private readonly PlayerDataService: PlayerDataService,
		private readonly components: Components,
	) {}

	/*
	--------------------------------------------------------------------
	--- Init / Start
	--------------------------------------------------------------------
	*/
	public onInit() {}

	public onStart() {
		Workspace.DescendantAdded.Connect((descendant) => {
			// this is too expensive, update me later
			if (!descendant.IsA("Tool")) return;

			const tool = descendant as Tool;
			const player = Players.GetPlayerFromCharacter(tool.Parent as Model);
			if (player) this.setupTool(tool, player);
		});

		Networking.Server.Get("PurchaseItem").SetCallback(async (player: Player, itemName: string) => {
			if (this.StoryMode) return `Successfully purchased ${itemName}`; // story

			try {
				return await this.PurchaseItem(player, itemName);
			} catch (e) {
				const msg = tostring(e);
				warn(`[${script.Name}] Purchase failed: ${player.Name} / ${itemName} / ${msg}`);
				return msg;
			}
		});

		Networking.Server.Get("GetAvailableItems").SetCallback(() => this.GetAvailableItems());

		Networking.Server.Get("GetItemData").SetCallback((_, itemName: string) => this.GetItemData(itemName));

		Players.PlayerRemoving.Connect((player: Player) => {
			debug(`[${script.Name}] PlayerRemoving: ${player.Name}`);

			const toolsToClean: Tool[] = [];
			for (const [tool, data] of this.activeItems) {
				if (data.Player === player) toolsToClean.push(tool);
			}
			for (const tool of toolsToClean) this.cleanupTool(tool);

			this.loadedProfiles.delete(player);
			this.pendingStarterGrant.delete(player);
		});

		Players.PlayerAdded.Connect((player: Player) => {
			debug(`[${script.Name}] PlayerAdded: ${player.Name}`);

			if (this.loadedProfiles.has(player)) this.grantStarterItem(player);
			else this.pendingStarterGrant.add(player);
		});

		this.PlayerDataService.ProfileLoaded.Connect((plr: Player) => {
			this.loadedProfiles.add(plr);

			if (this.pendingStarterGrant.delete(plr)) this.grantStarterItem(plr);
		});
	}

	/*
	--------------------------------------------------------------------
	--- Private Methods
	--------------------------------------------------------------------
	*/
	private setupTool(tool: Tool, player: Player) {
		const itemData = this.getItemData(tool.Name);
		if (!itemData || this.activeItems.has(tool)) return;

		debug(`[${script.Name}] setupTool: ${player.Name} -> ${tool.Name}`);

		const [ok, component] = xpcall(
			() => this.components.addComponent(tool, ItemComponent),
			(e) => warn(`${tool.Name}'s component creation failed:\n${e}`),
		);

		// what if it fails? tool would be stranded?
		if (!ok || component === undefined) return;

		const [setupOk, initialized] = xpcall(
			() => {
				debug(`[${script.Name}] Creating behavior instance: ${tool.Name}`);
				return component.Init();
			},
			(e) => warn(`${tool.Name}'s behavior initialization failed:\n${e}`),
		);

		if (!setupOk || !initialized) {
			this.components.removeComponent(tool, ItemComponent);
			return;
		}

		debug(`[${script.Name}] Behavior.Setup complete: ${tool.Name}`);

		const trove = new Trove();

		const activeItem: Types.ActiveItem = {
			Tool: tool,
			Player: player,
			Component: component,
			Trove: trove,
		};

		this.activeItems.set(tool, activeItem);

		trove.add(
			tool.AncestryChanged.Connect(() => {
				debug(`[${script.Name}] Tool AncestryChanged: ${player.Name} -> ${tool.Name}`);
				if (!tool.IsDescendantOf(Workspace) && !tool.IsDescendantOf(player)) this.cleanupTool(tool);
			}),
		);

		// XXX: "ItemGranted" and "ItemEquipped"? kinda confusing.
		Networking.Server.Get("ItemGranted").SendToPlayer(player, tool); // re-fire, since the client has already cleared its connections, it needs to remake them.
		info(`[${script.Name}] ItemEquipped: ${player.Name} -> ${tool.Name}`);
		this.ItemEquipped.Fire(player, tool.Name);
	}

	private cleanupTool(tool: Tool) {
		const activeItem = this.activeItems.get(tool);
		if (!activeItem) return;

		debug(`[${script.Name}] cleanupTool: ${activeItem.Player.Name} -> ${tool.Name}`);
		activeItem.Trove.clean();
		this.components.removeComponent(tool, ItemComponent);
		this.activeItems.delete(tool);
	}

	/*
	--------------------------------------------------------------------
	--- Public API
	--------------------------------------------------------------------
	*/
	public async PurchaseItem(player: Player, itemName: string): Promise<string> {
		assert(this.purchaseCheck([player, itemName]));

		debug(`[${script.Name}] PurchaseItem called: ${player.Name} -> ${itemName}`);

		// Validate
		const itemData = this.getItemData(itemName);
		if (!itemData) {
			warn(`[${script.Name}] Invalid item purchase attempt: ${player.Name} / ${itemName}`);
			throw "Item does not exist";
		}

		if (this.purchasesInProgress.has(player)) {
			warn(`[${script.Name}] Purchase already in progress: ${player.Name} / ${itemName}`);
			throw "Purchase already in progress";
		}

		if (this.HasItem(player, itemName)) {
			warn(`[${script.Name}] Duplicate purchase attempt: ${player.Name} / ${itemName}`);
			throw "Item already bought";
		}

		this.purchasesInProgress.add(player);

		try {
			const data = this.PlayerDataService.GetPlayerData(player);
			const points = data.Points;

			if (points < itemData.Price) {
				warn(
					`[${script.Name}] Insufficient points: ${player.Name} / ${itemName} / need ${itemData.Price}, have ${points}`,
				);
				throw `Insufficient points, need ${itemData.Price - points} more points`;
			}

			// recheck after in case the item was granted in the meantime
			if (this.HasItem(player, itemName)) throw "Item already bought";

			const template = this.ItemsFolder?.FindFirstChild(itemData.Name) as Tool | undefined;
			if (!template) throw "Item template missing";

			const starterGear = this.getContainer(player, "StarterGear");
			const backpack = this.getContainer(player, "Backpack");

			// build both copies before charging, so a failure here costs the player nothing
			const tool = template.Clone();
			const backpackTool = template.Clone();

			this.PlayerDataService.UpdatePlayerStat(player, "Points", -itemData.Price);

			try {
				tool.Parent = starterGear;
				backpackTool.Parent = backpack;
				// prob this is redundant with the DescendantAdded workspace connection.
				this.setupTool(backpackTool, player);
			} catch (e) {
				tool.Destroy();
				backpackTool.Destroy();
				this.PlayerDataService.UpdatePlayerStat(player, "Points", itemData.Price);
				throw e;
			}

			this.ItemPurchased.Fire(player, itemData.Name);
			Networking.Server.Get("ItemGranted").SendToPlayer(player, backpackTool);

			info(`[${script.Name}] Purchased: ${player.Name} / ${itemData.Name} (-${itemData.Price} pts)`);
			return `Successfully purchased ${itemName}`;
		} finally {
			this.purchasesInProgress.delete(player);
		}
	}

	public GetItemData(itemName: string): Types.ItemData | undefined {
		return this.getItemData(itemName);
	}

	public HasItem(player: Player, itemName: string): boolean {
		const starterGear = this.getContainer(player, "StarterGear");
		if (!starterGear) return false;

		return starterGear.FindFirstChild(itemName) !== undefined;
	}

	public IsValidItem(itemName: string): boolean {
		return this.getItemData(itemName) !== undefined;
	}

	public GetAvailableItems(): Types.ItemData[] {
		const items: Types.ItemData[] = [];
		if (!this.ItemsFolder) return items;

		for (const item of this.ItemsFolder.GetChildren()) {
			const itemData = this.getItemData(item.Name);
			if (itemData === undefined) continue;
			items.push(itemData);
		}
		return items;
	}
}
