import { DiceEffect } from "./DiceEffect";
import { ISelectEffect } from "./Phases/ISelectEffect";
import { Combo } from "../Data/Combo";
import { ScoreResult } from "Game/Gameplay/States/Farkle/Rules/FarkleScoreCalculator";
import { RolledDice } from "../Data/RolledDice";
import { FarkleData } from "Game/Gameplay/States";

export class GhostDiceEffect extends DiceEffect implements ISelectEffect {

    constructor() {
        super("ghost");
    }

    public onSelect(
        combo: Combo,
        result: ScoreResult,
        rolledDice: RolledDice,
        index: number
    ): void {

        const participated = result.combinations.some(c =>
            c.usedIndexes.indexOf(index) >= 0
        );

        if (!participated) return;

        combo.score = Math.floor(combo.score / 3);
    }
}