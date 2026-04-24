import { DiceSideConfig } from "./DiceSideConfig";
import { DiceEffect } from "../Effects/DiceEffect";

export class Dice {

    public readonly id: string;

    private readonly sides: DiceSideConfig[];
    private readonly prefixEffects: DiceEffect[];
    private readonly secondPrefix: DiceEffect | null;
    private readonly suffix: DiceEffect | null;

    constructor(
        id: string,
        sides: DiceSideConfig[],
        prefixEffects: DiceEffect[] = [],
        secondPrefix: DiceEffect | null = null,
        suffix: DiceEffect | null = null
    ) {
        this.id = id;
        this.sides = [...sides];
        this.prefixEffects = [...prefixEffects];
        this.secondPrefix = secondPrefix;
        this.suffix = suffix;
    }

    public getSide(index: number): DiceSideConfig | null {
        if (index < 0 || index >= this.sides.length) return null;
        return this.sides[index];
    }

    public getSideValue(index: number): DiceSideConfig | null {
        return this.getSide(index);
    }

    public getSides(): DiceSideConfig[] {
        return [...this.sides];
    }

    public getEffects(): DiceEffect[] {
        return [...this.prefixEffects];
    }

    public getSecondPrefix(): DiceEffect | null {
        return this.secondPrefix;
    }

    public getSuffix(): DiceEffect | null {
        return this.suffix;
    }

    public getAllEffects(): DiceEffect[] {
        const result: DiceEffect[] = [];

        result.push(...this.prefixEffects);

        if (this.secondPrefix) {
            result.push(this.secondPrefix);
        }

        if (this.suffix) {
            result.push(this.suffix);
        }

        return result;
    }
}