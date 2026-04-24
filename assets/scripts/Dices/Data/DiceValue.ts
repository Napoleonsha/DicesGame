import { DiceEffect } from "../Effects/DiceEffect";

export class DiceValue {

    public score: number;
    public effects: DiceEffect[];

    constructor(
        score: number = 0,
        effects: DiceEffect[] = []
    ) {

        this.score = score;
        this.effects = effects;

    }

}
