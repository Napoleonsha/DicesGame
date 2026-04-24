export class PlayerDeckSlotData {
    public readonly slotId: string;
    public readonly diceId: string;

    constructor(slotId: string, diceId: string) {
        this.slotId = slotId;
        this.diceId = diceId;
    }

    public clone(): PlayerDeckSlotData {
        return new PlayerDeckSlotData(this.slotId, this.diceId);
    }

    public static tryParse(raw: unknown): PlayerDeckSlotData | null {
        if (!raw || typeof raw !== "object") {
            return null;
        }

        const candidate = raw as { slotId?: unknown; diceId?: unknown };
        if (typeof candidate.slotId !== "string" || candidate.slotId.length === 0) {
            return null;
        }

        if (typeof candidate.diceId !== "string" || candidate.diceId.length === 0) {
            return null;
        }

        return new PlayerDeckSlotData(candidate.slotId, candidate.diceId);
    }
}
