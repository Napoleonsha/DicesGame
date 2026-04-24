export interface CombinationResult {
    score: number;
    usedIndexes: number[];
}

export interface IFarkleCombination {
    id: string;
    find(dices: number[]): CombinationResult[];
}