import { IFarkleCombination, CombinationResult } from "./IFarkleCombinations";
import { FarkleRulesConfig } from "./FarkleRulesConfig";

export class SingleOneCombination implements IFarkleCombination {

    public readonly id = "single-one";

    constructor(private rules: FarkleRulesConfig) { }

    find(dices: number[]): CombinationResult[] {
        const results: CombinationResult[] = [];

        for (let i = 0; i < dices.length; i++) {
            if (dices[i] === 1) {
                results.push({
                    score: this.rules.singleOneScore,
                    usedIndexes: [i]
                });
            }
        }

        return results;
    }
}

export class SingleFiveCombination implements IFarkleCombination {

    public readonly id = "single-five";

    constructor(private rules: FarkleRulesConfig) { }

    find(dices: number[]): CombinationResult[] {
        const results: CombinationResult[] = [];

        for (let i = 0; i < dices.length; i++) {
            if (dices[i] === 5) {
                results.push({
                    score: this.rules.singleFiveScore,
                    usedIndexes: [i]
                });
            }
        }

        return results;
    }
}

export class MultipleOfKindCombination implements IFarkleCombination {

    public readonly id = "multiple-of-kind";

    constructor(private rules: FarkleRulesConfig) { }

    find(dices: number[]): CombinationResult[] {

        const map: Record<number, number[]> = {};

        for (let i = 0; i < dices.length; i++) {
            const val = dices[i];
            if (!map[val]) map[val] = [];
            map[val].push(i);
        }

        const results: CombinationResult[] = [];

        for (const key in map) {
            const value = Number(key);
            const indexes = map[value];

            if (indexes.length < 3) continue;

            for (let count = 3; count <= indexes.length; count++) {

                const used = indexes.slice(0, count);

                const base = this.rules.getThreeOfKindScore(value);
                const score = base * (count - 2);

                results.push({
                    score,
                    usedIndexes: used
                });
            }
        }

        return results;
    }
}

export class ThreePairsCombination implements IFarkleCombination {

    public readonly id = "three-pairs";

    constructor(private rules: FarkleRulesConfig) { }

    find(dices: number[]): CombinationResult[] {
        if (dices.length !== 6) return [];

        const counts: Record<number, number> = {};

        for (let i = 0; i < dices.length; i++) {
            counts[dices[i]] = (counts[dices[i]] || 0) + 1;
        }

        let pairs = 0;

        for (const key in counts) {
            if (counts[key] === 2) pairs++;
        }

        if (pairs === 3) {
            return [{
                score: this.rules.threePairsScore,
                usedIndexes: [0, 1, 2, 3, 4, 5]
            }];
        }

        return [];
    }
}

export class SmallStraightCombination implements IFarkleCombination {

    public readonly id = "small-straight";

    constructor(private rules: FarkleRulesConfig) { }

    find(dices: number[]): CombinationResult[] {
        if (dices.length < 5) return [];

        const unique: number[] = [];

        for (let i = 0; i < dices.length; i++) {
            if (unique.indexOf(dices[i]) === -1) {
                unique.push(dices[i]);
            }
        }

        unique.sort((a, b) => a - b);

        const pattern1 = [1, 2, 3, 4, 5];
        const pattern2 = [2, 3, 4, 5, 6];

        const match1 = pattern1.every(v => unique.indexOf(v) !== -1);
        const match2 = pattern2.every(v => unique.indexOf(v) !== -1);

        if (match1 || match2) {
            return [{
                score: this.rules.smallStraightScore,
                usedIndexes: [0, 1, 2, 3, 4]
            }];
        }

        return [];
    }
}

export class BigStraightCombination implements IFarkleCombination {

    public readonly id = "big-straight";

    constructor(private rules: FarkleRulesConfig) { }

    find(dices: number[]): CombinationResult[] {
        if (dices.length !== 6) return [];

        const sorted = dices.slice().sort((a, b) => a - b);
        const pattern = [1, 2, 3, 4, 5, 6];

        for (let i = 0; i < 6; i++) {
            if (sorted[i] !== pattern[i]) return [];
        }

        return [{
            score: this.rules.bigStraightScore,
            usedIndexes: [0, 1, 2, 3, 4, 5]
        }];
    }
}

export class TwoTripletsCombination implements IFarkleCombination {

    public readonly id = "two-triplets";

    constructor(private rules: FarkleRulesConfig) { }

    find(dices: number[]): CombinationResult[] {
        if (dices.length !== 6) return [];

        const counts: Record<number, number> = {};

        for (let i = 0; i < dices.length; i++) {
            counts[dices[i]] = (counts[dices[i]] || 0) + 1;
        }

        let triplets = 0;

        for (const key in counts) {
            if (counts[key] === 3) triplets++;
        }

        if (triplets === 2) {
            return [{
                score: this.rules.twoTripletsScore,
                usedIndexes: [0, 1, 2, 3, 4, 5]
            }];
        }

        return [];
    }
}