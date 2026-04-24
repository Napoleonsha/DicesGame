import { log } from "cc";
import { Deck } from "./Deck";
import { InventoryItem } from "./Data/InventoryItem";
import { PlayerDeckSlotData } from "./Data/PlayerDeckSlotData";
import { DiceItem } from "./Data/DiceItem";
import { PlayerProfileData } from "./Data/PlayerProfileData";
import { RunSession } from "./Data/RunSession";
import { DiceItemFactory } from "./DiceItemFactory";

const STORAGE_KEY = "player_profile";
const DEFAULT_DECK_SIZE = 6;
const STARTER_DICE_ID_PREFIX = "starter-dice-";

export class PlayerProfile {
    private readonly storageKey: string;
    private readonly diceFactory = new DiceItemFactory();

    public deck: Deck = new Deck();
    public inventory: InventoryItem[] = [];
    public diceInventory: DiceItem[] = [];
    public currentRun: RunSession = RunSession.createInactive();

    constructor(storageKey: string = STORAGE_KEY) {
        this.storageKey = storageKey;
        this.load();
    }

    public getDiceById(id: string): DiceItem | null {
        const found = this.diceInventory.find((dice) => dice.id.value === id);
        return found ? found.clone() : null;
    }

    public ensureDiceDeckIntegrity(): void {
        if (this.isDiceDeckValid()) {
            return;
        }

        this.resetDiceLoadoutToDefault();
        this.save();
    }

    public replaceDiceLoadout(dices: ReadonlyArray<DiceItem>): void {
        const loadedDiceInventory = this.buildDiceInventoryFromData(dices);
        if (loadedDiceInventory === null || loadedDiceInventory.length === 0) {
            throw new Error("PlayerProfile dice loadout should contain unique dice items");
        }

        this.deck.clear();
        this.diceInventory = loadedDiceInventory;
        for (const dice of this.diceInventory) {
            this.deck.addDice(dice.id.value);
        }

        this.save();
    }

    public static createStarterDiceIds(): string[] {
        return Array.from({ length: DEFAULT_DECK_SIZE }, (_, index) => `${STARTER_DICE_ID_PREFIX}${index}`);
    }

    private toData(): PlayerProfileData {
        const deckData = this.deck.getAllDices().map((entry) => new PlayerDeckSlotData(entry.slotId, entry.diceId));
        return new PlayerProfileData(deckData, this.inventory, this.diceInventory, this.currentRun);
    }

    private save(): void {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.toData()));
            log("PlayerProfile saved");
        } catch (error) {
            log("Failed saving PlayerProfile", error);
        }
    }

    private load(): void {
        try {
            const raw = localStorage.getItem(this.storageKey);
            if (!raw) {
                this.createDefaultProfile();
                return;
            }

            const parsed = JSON.parse(raw) as unknown;
            const data = PlayerProfileData.tryParse(parsed);
            if (data === null || !this.tryLoadFromData(data)) {
                log("PlayerProfile data is incompatible. Hard reset to defaults");
                this.createDefaultProfile();
                return;
            }

            log("Loaded PlayerProfile", this.toData());
        } catch (error) {
            log("Failed loading PlayerProfile", error);
            this.createDefaultProfile();
        }
    }

    private tryLoadFromData(data: PlayerProfileData): boolean {
        const loadedDiceInventory = this.buildDiceInventoryFromData(data.diceInventory);
        if (loadedDiceInventory === null) {
            return false;
        }

        const diceIdsSet = new Set<string>(loadedDiceInventory.map((dice) => dice.id.value));
        if (!this.isDeckDataValid(data.deck, diceIdsSet)) {
            return false;
        }

        this.deck.clear();
        for (const deckEntry of data.deck) {
            this.deck.addDice(deckEntry.diceId, deckEntry.slotId);
        }

        this.inventory = data.inventory.map((item) => item.clone());
        this.diceInventory = loadedDiceInventory;
        this.currentRun = data.currentRun.clone();
        return true;
    }

    private createDefaultProfile(): void {
        this.resetDiceLoadoutToDefault();
        this.inventory = [];
        this.currentRun = RunSession.createInactive();
        this.save();
    }

    private resetDiceLoadoutToDefault(): void {
        this.deck.clear();
        this.diceInventory = this.createDefaultDiceInventory();
        for (const dice of this.diceInventory) {
            this.deck.addDice(dice.id.value);
        }
    }

    private createDefaultDiceInventory(): DiceItem[] {
        return PlayerProfile.createStarterDiceIds().map((id) => this.diceFactory.createBasicDice(id));
    }

    private buildDiceInventoryFromData(dices: ReadonlyArray<DiceItem>): DiceItem[] | null {
        const loaded: DiceItem[] = [];
        const seenDiceIds = new Set<string>();

        for (const dice of dices) {
            if (!dice || seenDiceIds.has(dice.id.value)) {
                return null;
            }

            loaded.push(dice.clone());
            seenDiceIds.add(dice.id.value);
        }

        return loaded;
    }

    private isDeckDataValid(deckData: ReadonlyArray<PlayerDeckSlotData>, diceIdsSet: ReadonlySet<string>): boolean {
        if (deckData.length === 0) {
            return false;
        }

        const seenDeckDiceIds = new Set<string>();
        const seenSlotIds = new Set<string>();
        for (const entry of deckData) {
            if (
                !entry ||
                !diceIdsSet.has(entry.diceId) ||
                seenDeckDiceIds.has(entry.diceId) ||
                seenSlotIds.has(entry.slotId)
            ) {
                return false;
            }

            seenDeckDiceIds.add(entry.diceId);
            seenSlotIds.add(entry.slotId);
        }

        return true;
    }

    private isDiceDeckValid(): boolean {
        if (this.diceInventory.length === 0 || this.deck.isEmpty()) {
            return false;
        }

        const inventoryDiceIds = new Set<string>();
        for (const dice of this.diceInventory) {
            if (!dice || inventoryDiceIds.has(dice.id.value)) {
                return false;
            }

            inventoryDiceIds.add(dice.id.value);
        }

        const deckDiceIds = this.deck.getAllDices().map((entry) => entry.diceId);
        if (deckDiceIds.length === 0) {
            return false;
        }

        const uniqueDeckDiceIds = new Set(deckDiceIds);
        if (uniqueDeckDiceIds.size !== deckDiceIds.length) {
            return false;
        }

        for (const deckDiceId of uniqueDeckDiceIds) {
            if (!inventoryDiceIds.has(deckDiceId)) {
                return false;
            }
        }

        return true;
    }
}
