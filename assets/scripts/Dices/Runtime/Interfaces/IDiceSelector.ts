import type { IReadonlyEvent } from "../../../CustomEvent";
import type { DiceRuntimeId } from "../../Data/DiceRuntimeId";

export interface IDiceSelector {
    get selectedDiceIds(): ReadonlySet<DiceRuntimeId>;
    get diceSelected(): IReadonlyEvent<[DiceRuntimeId]>;
    get diceDeselected(): IReadonlyEvent<[DiceRuntimeId]>;

    enable(): void;
    disable(): void;
}
