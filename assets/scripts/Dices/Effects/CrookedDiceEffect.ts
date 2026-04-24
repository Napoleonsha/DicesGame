import { DiceEffect } from "./DiceEffect";
import { EDicePrefixType } from "../Configs/EDicePrefixType";
import { IPrepareRollEffect } from "./Phases/IPrepareRollEffect";
import { RolledDice } from "../Data/RolledDice";

export class CrookedDiceEffect extends DiceEffect implements IPrepareRollEffect {
    constructor() {
        super(EDicePrefixType.CROOKED);
    }

    public prepareRoll(rolled: RolledDice): RolledDice {
        return new RolledDice(rolled.dice, this.getSide());
    }

    private getSide(): number {
        const r = Math.random() * 10;

        if (r < 3) return 1;  
        if (r < 4) return 2;   
        if (r < 5) return 3;   
        if (r < 6) return 4;   
        if (r < 9) return 5;   
        return 6;              
    }
}