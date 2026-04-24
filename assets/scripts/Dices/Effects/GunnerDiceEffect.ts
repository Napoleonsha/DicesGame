import { DiceEffect } from "./DiceEffect";
import { ISelectEffect } from "./Phases/ISelectEffect";
import { Combo } from "../Data/Combo";
import { ScoreResult } from "Game/Gameplay/States/Farkle/Rules/FarkleScoreCalculator";
import { RolledDice } from "../Data/RolledDice";
import { EDiceSuffixType } from "../Configs/EDiceSuffixType";
export class GunnerDiceEffect extends DiceEffect implements ISelectEffect {

    constructor() {
        super(EDiceSuffixType.GUNNER);
    }

    public onSelect(
        combo: Combo,
        result: ScoreResult,
        rolledDice: RolledDice,
        index: number
    ): void {

        let participated = false;

        for (let i = 0; i < result.combinations.length; i++) {
            const c = result.combinations[i];

            if (c.usedIndexes.indexOf(index) !== -1) {
                participated = true;
                break;
            }
        }

        if (!participated) return;

        let valid = false;

        for (let i = 0; i < result.combinations.length; i++) {
            const c = result.combinations[i];

            if (c.id === "multiple-of-kind") {
                valid = true;
                break;
            }
        }

        if (valid) {
            combo.score += 300;
        }
    }
}