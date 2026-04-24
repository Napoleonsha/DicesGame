export class InventoryItemData {
    public readonly diceId: string;
    constructor(diceId: string) {
        this.diceId = diceId;
    }
}
export class InventoryItem {
    public readonly diceId: string;
    constructor(data: InventoryItemData) {
        this.diceId = data.diceId;
    }

    public clone(): InventoryItem {
        return new InventoryItem(new InventoryItemData(this.diceId));
    }

    public static tryParse(raw: unknown): InventoryItem | null {
        if (!raw || typeof raw !== "object") return null;
        const candidate = raw as { diceId?: unknown };
        if (typeof candidate.diceId !== "string") return null;
        return new InventoryItem(new InventoryItemData(candidate.diceId));
    }
}