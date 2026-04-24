import { ScoreResult } from "Game/Gameplay/States/Farkle/Rules/FarkleScoreCalculator";
import { RolledDice } from "Game/Dices/Data/RolledDice";
import { FarkleData } from "Game/Gameplay/States";

export interface IAfterRollEffect {
    afterRoll(
        result: ScoreResult,
        dice: RolledDice,
        index: number,
        data: FarkleData
    ): void | Promise<void>;
}
