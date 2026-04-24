import { Combo } from "Game/Dices/Data/Combo";
import { RolledDice } from "Game/Dices/Data/RolledDice";
import { ScoreResult } from "Game/Gameplay/States/Farkle/Rules/FarkleScoreCalculator";
import { FarkleData } from "Game/Gameplay/States";

export interface ISelectEffect {
    onSelect(
        combo: Combo,
        result: ScoreResult,
        rolledDice: RolledDice,
        index: number,
        data: FarkleData
    ): void;
}
