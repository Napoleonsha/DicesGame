export class DiceDataId {
    public readonly value: string;

    constructor(value: string) {
        this.value = value;
    }

    public clone(): DiceDataId {
        return new DiceDataId(this.value);
    }

    public toString(): string {
        return this.value;
    }

    public static tryParse(raw: unknown): DiceDataId | null {
        if (typeof raw !== "string" || raw.length === 0) {
            return null;
        }

        return new DiceDataId(raw);
    }
}
