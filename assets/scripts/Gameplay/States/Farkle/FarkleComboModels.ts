import type { RolledDice } from "../../../Dices";
import type { BattleDeckDie } from "../../GameplayData";
import type { PlayedCombination, ScoreResult } from "./Rules/FarkleScoreCalculator";
import type { Combo } from "../../../Dices/Data/Combo";
function clonePlayedCombination(combination: PlayedCombination): PlayedCombination {
    return {
        id: combination.id,
        usedIndexes: [...combination.usedIndexes],
        score: combination.score,
        hasLoaEffect: combination.hasLoaEffect,
    };
}
export function cloneScoreResult(result: ScoreResult): ScoreResult {
    return {
        score: result.score,
        usedIndexes: [...result.usedIndexes],
        combinations: result.combinations.map(clonePlayedCombination),
        mainCombinationId: result.mainCombinationId,
    };
}
export class FarkleSelectionSnapshot {
    public readonly count: number;
    public readonly score: number;
    public readonly invalid: boolean;

    public constructor(count: number, score: number, invalid: boolean) {
        this.count = count;
        this.score = score;
        this.invalid = invalid;
    }
}
export class FarkleScorePreviewSnapshot {
    public readonly selectedDicesCount: number;
    public readonly score: number;
    public readonly multiplier: number;

    public constructor(selectedDicesCount: number, score: number, multiplier: number) {
        this.selectedDicesCount = selectedDicesCount;
        this.score = score;
        this.multiplier = multiplier;
    }

    public get totalScore(): number {
        return this.score * this.multiplier;
    }
}
export class FarkleTurnCombination {
    public readonly selectedDeckDices: ReadonlyArray<BattleDeckDie>;
    public readonly scoreResult: ScoreResult;
    public readonly baseScore: number;
    public readonly multiplier: number;
    public readonly totalScore: number;

    public constructor(
        selectedDeckDices: ReadonlyArray<BattleDeckDie>,
        scoreResult: ScoreResult,
        baseScore: number,
        multiplier: number,
    ) {
        this.selectedDeckDices = [...selectedDeckDices];
        this.scoreResult = cloneScoreResult(scoreResult);
        this.baseScore = baseScore;
        this.multiplier = multiplier;

        this.totalScore = baseScore * multiplier;
    }

    public get count(): number {
        return this.selectedDeckDices.length;
    }
}
export class FarkleSelectedCombination {
    public readonly selectedRolledDices: ReadonlyArray<RolledDice>;
    public readonly selectedDeckDices: ReadonlyArray<BattleDeckDie>;

    private _scoreResult: ScoreResult;
    private _baseScore: number;
    private _multiplier: number;

    constructor(
        selectedRolledDices: ReadonlyArray<RolledDice>,
        selectedDeckDices: ReadonlyArray<BattleDeckDie>,
        scoreResult: ScoreResult,
        baseScore: number,
        multiplier: number,
    ) {
        this.selectedRolledDices = [...selectedRolledDices];
        this.selectedDeckDices = [...selectedDeckDices];
        this._scoreResult = cloneScoreResult(scoreResult);
        this._baseScore = baseScore;
        this._multiplier = multiplier;
    }

    public isValid(): boolean {
        return this.count > 0 && this.count === this._scoreResult.usedIndexes.length;
    }

    public get count(): number {
        return this.selectedRolledDices.length;
    }

    public get baseScore(): number {
        return this._baseScore;
    }

    public get multiplier(): number {
        return this._multiplier;
    }

    public applyFinalCombo(combo: Combo): void {
        this._baseScore = combo.score;
        this._multiplier = combo.multiplier;
        this._scoreResult.score = combo.score * combo.multiplier;
    }

    public toTurnCombination(): FarkleTurnCombination {
        return new FarkleTurnCombination(
            this.selectedDeckDices,
            this._scoreResult,
            this._baseScore,
            this._multiplier
        );
    }

    public get selectionSnapshot(): FarkleSelectionSnapshot {
        return new FarkleSelectionSnapshot(this.count, this._scoreResult.score, !this.isValid());
    }

    public get scorePreviewSnapshot(): FarkleScorePreviewSnapshot {
        return new FarkleScorePreviewSnapshot(this.count, this._baseScore, this._multiplier);
    }
}