import { RolledDice } from "../Data/RolledDice";
import { Dice } from "../Data/Dice";

export class DiceValueExtractor {

    static extractValues(
        dices: RolledDice[],
        diceModels: Dice[]
    ): number[] {

        const values: number[] = [];

        for (let i = 0; i < dices.length; i++) {

            const rolled = dices[i];
            const diceModel = diceModels[i];

            if (!diceModel) {
                values.push(0);
                continue;
            }

            const sideIndex = rolled.side - 1;

            const sideValue = diceModel.getSideValue(sideIndex);

            values.push(sideValue?.score ?? 0);

        }

        return values;

    }

}
