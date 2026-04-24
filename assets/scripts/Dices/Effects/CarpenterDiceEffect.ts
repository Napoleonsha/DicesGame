import { ScoreResult } from "Game/Gameplay/States/Farkle/Rules/FarkleScoreCalculator";
import { EDiceSuffixType } from "../Configs/EDiceSuffixType";
import { DiceEffect } from "./DiceEffect";
import { IAfterRollEffect } from "./Phases/IAfterRollEffect";
import { RolledDice } from "../Data/RolledDice";
import { ISelectEffect } from "./Phases/ISelectEffect";
import { Combo } from "../Data/Combo";
import { Logger } from "Game/Dev/Logger";

export class CarpenterDiceEffect extends DiceEffect implements IAfterRollEffect, ISelectEffect {
    constructor() {
        super(EDiceSuffixType.CARPENTER);
    }

    public afterRoll(result: ScoreResult, rolledDice: RolledDice, index: number): void {
        if (rolledDice.side === 4 && index in result.usedIndexes === false) {
            result.usedIndexes.push(index);
        }
    }

    onSelect(combo: Combo, result: ScoreResult, rolledDice: RolledDice, index: number): void {
        if (rolledDice.side === 4 && index in result.usedIndexes === false) {
            combo.score += 40;
            result.usedIndexes.push(index);
            Logger.log(`CARPENTER EFFECT ${combo.score}`);
        }
    }
}
