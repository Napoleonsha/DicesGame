import { DiceEffect } from "./DiceEffect";
import { ISelectEffect } from "./Phases/ISelectEffect";
import { Combo } from "../Data/Combo";
import { ScoreResult } from "Game/Gameplay/States/Farkle/Rules/FarkleScoreCalculator";
import { RolledDice } from "../Data/RolledDice";
import { EDiceSuffixType } from "../Configs/EDiceSuffixType";

export class ParrotDiceEffect extends DiceEffect implements ISelectEffect {

    constructor() {
        super(EDiceSuffixType.PARROT);
    }

    public onSelect(
        combo: Combo,
        result: ScoreResult,
        rolledDice: RolledDice,
        index: number
    ): void {

        if (index !== 0) return;

        const used = new Set<number>(result.usedIndexes);

    }
}
