import { DiceEffect } from "./DiceEffect";
import { ISelectEffect } from "./Phases/ISelectEffect";
import { IBeforeStoreEffect } from "./Phases/IBeforeStoreEffect";
import { Combo } from "../Data/Combo";
import { ScoreResult } from "Game/Gameplay/States/Farkle/Rules/FarkleScoreCalculator";
import { RolledDice } from "../Data/RolledDice";
import { EDiceBaseType } from "../Configs/EDiceBaseType";
import { FarkleData } from "Game/Gameplay/States";

export class LoaDiceEffect extends DiceEffect implements ISelectEffect, IBeforeStoreEffect {

    constructor() {
        super(EDiceBaseType.LOA);
    }

    public onSelect(
        combo: Combo,
        result: ScoreResult,
        rolledDice: RolledDice,
        index: number,
        data: FarkleData
    ): void {

        if (!this.isDiceInCombo(result, index)) return;

        combo.multiplier += 3;
    }

    public beforeStore(
        combo: Combo,
        rolledDices: ReadonlyArray<RolledDice>,
        data: FarkleData
    ): void {

        if (!this.hasLoa(rolledDices)) return;

        if (Math.random() >= 0.5) {
            combo.multiplier = 0;
        }
    }

    private isDiceInCombo(result: ScoreResult, index: number): boolean {
        return result.combinations.some(c => c.usedIndexes.indexOf(index) !== -1);
    }

    private hasLoa(dices: ReadonlyArray<RolledDice>): boolean {
        return dices.some(d => d.dice.base?.type === EDiceBaseType.LOA);
    }
}