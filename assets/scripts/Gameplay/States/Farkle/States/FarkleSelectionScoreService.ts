import type { RolledDice } from "Game/Dices";
import type { Combo } from "Game/Dices/Data/Combo";
import { DiceEffectProcessor } from "Game/Dices/Effects/DiceEffectProcessor";
import { FarkleScoreCalculator, ScoreResult } from "../Rules/FarkleScoreCalculator";
import { FarkleData } from "../FarkleData";

export class FarkleSelectionScoreService {
    private readonly _calculator = new FarkleScoreCalculator();
    private readonly _effects: DiceEffectProcessor;

    constructor(effects: DiceEffectProcessor) {
        this._effects = effects;
    }

    public calculate(
        dices: RolledDice[],
        data: FarkleData
    ): { result: ScoreResult; combo: Combo } {

        const result = this._calculator.calculateScore(dices);

        let combo: Combo = {
            score: result.score,
            multiplier: 1
        };

        combo = this._effects.processOnSelect(combo, result, dices, data);

        result.score = combo.score * combo.multiplier;

        return { result, combo };
    }
}