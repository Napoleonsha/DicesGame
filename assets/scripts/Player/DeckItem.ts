export class DeckItemData {
    public readonly slotId: string;
    public readonly diceId: string;

    constructor(slotId: string, diceId: string) {
        this.slotId = slotId;
        this.diceId = diceId;
    }
}

export class DeckItem {
    public readonly slotId: string;
    public readonly diceId: string;

    constructor(data: DeckItemData) {
        this.slotId = data.slotId;
        this.diceId = data.diceId;
    }

}
