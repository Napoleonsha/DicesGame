import { InventoryItem } from "./InventoryItem";
import { PlayerDeckSlotData } from "./PlayerDeckSlotData";
import { DiceItem } from "./DiceItem";
import { RunSession } from "./RunSession";

export class PlayerProfileData {
    public readonly deck: PlayerDeckSlotData[];
    public readonly inventory: InventoryItem[];
    public readonly diceInventory: DiceItem[];
    public readonly currentRun: RunSession;

    constructor(
        deck: PlayerDeckSlotData[],
        inventory: InventoryItem[],
        diceInventory: DiceItem[],
        currentRun: RunSession,
    ) {
        this.deck = deck.map((entry) => entry.clone());
        this.inventory = inventory.map((item) => item.clone());
        this.diceInventory = diceInventory.map((dice) => dice.clone());
        this.currentRun = currentRun.clone();
    }

    public clone(): PlayerProfileData {
        return new PlayerProfileData(
            this.deck,
            this.inventory,
            this.diceInventory,
            this.currentRun,
        );
    }

    public static tryParse(raw: unknown): PlayerProfileData | null {
        if (!raw || typeof raw !== "object") {
            return null;
        }

        const candidate = raw as {
            deck?: unknown;
            inventory?: unknown;
            diceInventory?: unknown;
            currentRun?: unknown;
        };

        const deck = this.parseArray(candidate.deck, PlayerDeckSlotData.tryParse);
        const inventory = this.parseArray(candidate.inventory, InventoryItem.tryParse);
        const diceInventory = this.parseArray(candidate.diceInventory, DiceItem.tryParse);
        const currentRun = RunSession.tryParse(candidate.currentRun);

        if (deck === null || inventory === null || diceInventory === null || currentRun === null) {
            return null;
        }

        return new PlayerProfileData(deck, inventory, diceInventory, currentRun);
    }

    private static parseArray<TModel>(
        raw: unknown,
        parser: (item: unknown) => TModel | null,
    ): TModel[] | null {
        if (!Array.isArray(raw)) {
            return null;
        }

        const parsed: TModel[] = [];
        for (const item of raw) {
            const parsedItem = parser(item);
            if (parsedItem === null) {
                return null;
            }

            parsed.push(parsedItem);
        }

        return parsed;
    }
}
