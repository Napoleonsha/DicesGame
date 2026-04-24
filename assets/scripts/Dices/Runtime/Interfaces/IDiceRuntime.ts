import type { DiceRuntimeId } from "../../Data/DiceRuntimeId";

export interface IDiceRuntime {
    destroyDice(diceId: DiceRuntimeId): void;
    destroyDices(diceIds: ReadonlyArray<DiceRuntimeId>): void;
    setSelectable(diceIds: ReadonlyArray<DiceRuntimeId>, enabled: boolean): void;
}
