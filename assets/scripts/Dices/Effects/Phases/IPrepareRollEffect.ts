import { RolledDice } from "../../Data/RolledDice";

export interface IPrepareRollEffect {
    prepareRoll(rolled: RolledDice): RolledDice;
}
