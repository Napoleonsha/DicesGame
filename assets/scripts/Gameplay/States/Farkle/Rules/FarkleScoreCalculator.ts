import { FarkleCombinationRegistry } from "./FarkleCombinationRegistry";
import { RolledDice } from "../../../../Dices/Data/RolledDice";
import { EDiceBaseType } from "../../../../Dices/Configs/EDiceBaseType";

export interface PlayedCombination {
    id: string;
    usedIndexes: number[];
    score: number;
    hasLoaEffect?: boolean;
}

export interface ScoreResult {
    score: number;
    usedIndexes: number[];
    combinations: PlayedCombination[];
    mainCombinationId: string | null;
}
export class FarkleScoreCalculator {

    private readonly registry: FarkleCombinationRegistry;
    constructor() {
        this.registry = FarkleCombinationRegistry.getInstance();
    }

    calculateScore(dices: RolledDice[]): ScoreResult {
        if (dices.length === 0) {
            return {
                score: 0,
                usedIndexes: [],
                combinations: [],
                mainCombinationId: null
            };
        }

        const values = dices.map(d => d.side);
        return this.bestScore(values);
    }

    private bestScore(dices: number[]): ScoreResult {

        let best: ScoreResult = {
            score: 0,
            usedIndexes: [],
            combinations: [],
            mainCombinationId: null
        };

        const combinations = this.registry.getAll();

        for (const combination of combinations) {
            const variants = combination.find(dices);

            for (const variant of variants) {

                const remaining = this.removeIndexes(dices, variant.usedIndexes);
                const next = this.bestScore(remaining);

                const totalScore = variant.score + next.score;

                if (totalScore > best.score) {
                    best = {
                        score: totalScore,
                        usedIndexes: variant.usedIndexes.concat(next.usedIndexes),
                        combinations: [
                            {
                                id: combination.id,
                                usedIndexes: variant.usedIndexes,
                                score: variant.score
                            },
                            ...next.combinations
                        ],
                        mainCombinationId: combination.id
                    };
                }
            }
        }
        return best;
    }

    private removeIndexes(dices: number[], indexes: number[]): number[] {
        const result: number[] = [];

        for (let i = 0; i < dices.length; i++) {
            if (indexes.indexOf(i) === -1) {
                result.push(dices[i]);
            }
        }

        return result;
    }
}