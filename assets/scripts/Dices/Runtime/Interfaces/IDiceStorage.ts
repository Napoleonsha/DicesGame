import type { DiceRuntimeId } from "../../Data/DiceRuntimeId";

export interface IDiceStorage {
    storeDice(runtimeId: DiceRuntimeId, batchSize?: number): void;
    removeDice(runtimeId: DiceRuntimeId): void;
    clearStorage(): void;
}
