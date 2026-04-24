import { DiceEffect } from "./DiceEffect";
import { EDicePrefixType } from "../Configs/EDicePrefixType";
import { IPrepareRollEffect } from "./Phases/IPrepareRollEffect";
import { RolledDice } from "../Data/RolledDice";

export class EvenDiceEffect extends DiceEffect implements IPrepareRollEffect {
    constructor() {
        super(EDicePrefixType.EVEN);
    }

    public prepareRoll(rolled: RolledDice): RolledDice {
        const updatedRolledDice = new RolledDice(rolled.dice, this.modifyRollSide(rolled.side));
        return updatedRolledDice;
    }

    private modifyRollSide(side: number): number {
        if (side % 2 === 0) return side;
        return Math.random() >= 0.5 ? side : side + 1;
    }
}
