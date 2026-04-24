import type { DiceToRoll } from "../../Data/DiceToRoll";

export interface IDiceRoller {
    rollDices(dicesToRoll: ReadonlyArray<DiceToRoll>): Promise<void>;
}
