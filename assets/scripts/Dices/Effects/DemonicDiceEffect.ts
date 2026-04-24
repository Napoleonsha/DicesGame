import { DiceEffect } from "./DiceEffect";
import { EDicePrefixType } from "../Configs/EDicePrefixType";
import { IPrepareRollEffect } from "./Phases/IPrepareRollEffect";
import { RolledDice } from "../Data/RolledDice";

export class DemonicDiceEffect extends DiceEffect implements IPrepareRollEffect {
    constructor() {
        super(EDicePrefixType.DEMONIC);
    }

    public prepareRoll(rolled: RolledDice): RolledDice {
        return new RolledDice(rolled.dice, this.getSide());
    }

    private getSide(): number {
        const r = Math.random();
        if (r < 0.5) return 6;
        if (r < 0.666) return 2;
        if (r < 0.833) return 3;
        return 4;
    }
}
