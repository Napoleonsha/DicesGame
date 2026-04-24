export class InventoryItem {
    public readonly id: string;
    public readonly name: string;
    public quantity: number;

    constructor(id: string, name: string, quantity: number = 1) {
        this.id = id;
        this.name = name;
        this.quantity = quantity;
    }

    public clone(): InventoryItem {
        return new InventoryItem(this.id, this.name, this.quantity);
    }

    public static tryParse(raw: unknown): InventoryItem | null {
        if (!raw || typeof raw !== "object") {
            return null;
        }

        const candidate = raw as { id?: unknown; name?: unknown; quantity?: unknown };
        if (typeof candidate.id !== "string" || candidate.id.length === 0) {
            return null;
        }

        if (typeof candidate.name !== "string") {
            return null;
        }

        if (typeof candidate.quantity !== "number" || !Number.isFinite(candidate.quantity) || candidate.quantity <= 0) {
            return null;
        }

        return new InventoryItem(candidate.id, candidate.name, candidate.quantity);
    }
}
