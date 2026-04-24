import { DiceEffect } from "./DiceEffect";
import { IRerollRestriction } from "./Modifiers/IRerollRestriction";
import { ISelectEffect } from "./Phases/ISelectEffect";
import { Combo } from "../Data/Combo";
import { ScoreResult } from "Game/Gameplay/States/Farkle/Rules/FarkleScoreCalculator";
import { RolledDice } from "../Data/RolledDice";
import { FarkleData } from "Game/Gameplay/States";
import { EDiceBaseType } from "../Configs/EDiceBaseType";

export class LeadDiceEffect extends DiceEffect implements IRerollRestriction, ISelectEffect {
    constructor() {
        super(EDiceBaseType.LEAD);
    }

    canReroll(): boolean {
        return false;
    }

    public onSelect(
        combo: Combo,
        result: ScoreResult,
        rolledDice: RolledDice,
        index: number,
        data: FarkleData
    ): void {

        const participated = result.combinations.some(c =>
            c.usedIndexes.indexOf(index) >= 0
        );

        if (!participated) return;

        combo.multiplier += 2;
    }
}
