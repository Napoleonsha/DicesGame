import { DiceEffect } from "./DiceEffect";
import { ISelectEffect } from "./Phases/ISelectEffect";
import { RolledDice } from "../Data/RolledDice";
import { ScoreResult } from "Game/Gameplay/States/Farkle/Rules/FarkleScoreCalculator";
import { EDiceSuffixType } from "../Configs/EDiceSuffixType";

export class CompassDiceEffect extends DiceEffect implements ISelectEffect {
    constructor() {
        super(EDiceSuffixType.COMPASS);
    }

    public onSelect(combo, result: ScoreResult, rolledDice: RolledDice, index: number): void {
    }
}
