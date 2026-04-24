import type { DiceRuntimeId } from "./DiceRuntimeId";

export class DiceToRoll {
    public readonly runtimeId: DiceRuntimeId;
    public readonly wantedSide: number;

    constructor(id: DiceRuntimeId, wantedSide: number) {
        this.runtimeId = id;
        this.wantedSide = wantedSide;
    }
}
