import { DeckItem, DeckItemData } from "./DeckItem";
export class Deck {
    private items: DeckItem[] = [];
    private nextSlotIndex = 0;

    private static BASE_SIZE = 6;

    public addDice(diceId: string, slotId?: string): DeckItem {
        if (this.hasDice(diceId)) {
            throw new Error(`Deck already contains dice '${diceId}'`);
        }

        const resolvedSlotId = slotId ?? this.createSlotId();
        const item = new DeckItem(new DeckItemData(resolvedSlotId, diceId));
        this.items.push(item);
        this.observeSlotId(resolvedSlotId);
        return item;
    }

    public removeDice(slotId: string): boolean {
        const index = this.items.findIndex((i) => i.slotId === slotId);
        if (index === -1) return false;
        this.items.splice(index, 1);
        return true;
    }

    public getAllDices(): DeckItem[] {
        return [...this.items];
    }

    public hasDice(diceId: string): boolean {
        return this.items.some((i) => i.diceId === diceId);
    }

    public get maxSize(): number {
        const hasGhost = this.items.some((i) => i.diceId === "ghost");
        return Deck.BASE_SIZE + (hasGhost ? 1 : 0);
    }

    public get size(): number {
        return this.items.length;
    }

    public isEmpty(): boolean {
        return this.items.length === 0;
    }

    public clear(): void {
        this.items = [];
        this.nextSlotIndex = 0;
    }

    private createSlotId(): string {
        const slotId = `deck-slot-${this.nextSlotIndex}`;
        this.nextSlotIndex++;
        return slotId;
    }

    private observeSlotId(slotId: string): void {
        const match = /^deck-slot-(\d+)$/.exec(slotId);
        if (!match) return;
        const nextIndex = Number(match[1]) + 1;
        if (nextIndex > this.nextSlotIndex) this.nextSlotIndex = nextIndex;
    }
}