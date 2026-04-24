import { DiceEffect } from "./DiceEffect";
import { EDiceBaseType } from "../Configs/EDiceBaseType";
import { ISelectEffect } from "./Phases/ISelectEffect";
import { ScoreResult } from "Game/Gameplay/States/Farkle/Rules/FarkleScoreCalculator";
import { Combo } from "../Data/Combo";
import { RolledDice } from "../Data/RolledDice";
import { Logger } from "Game/Dev/Logger";

export class RubyDiceEffect extends DiceEffect implements ISelectEffect {
    constructor() {
        super(EDiceBaseType.RUBY);
    }

    onSelect(combo: Combo, result: ScoreResult, rolledDice: RolledDice, index: number): void {
        combo.multiplier += 0.5;
    }
}
