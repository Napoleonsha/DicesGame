import { DiceEffect } from "./DiceEffect";
import { ISelectEffect } from "./Phases/ISelectEffect";
import { Combo } from "../Data/Combo";
import { ScoreResult } from "Game/Gameplay/States/Farkle/Rules/FarkleScoreCalculator";
import { RolledDice } from "../Data/RolledDice";
import { BaseCombatant } from "../../Gameplay/PlayerAndEnemies/BaseCombatant";
import { EDicePrefixType } from "../Configs/EDicePrefixType";
import { FarkleData } from "Game/Gameplay/States";
export class PlagueDiceEffect extends DiceEffect implements ISelectEffect {
    constructor() {
        super(EDicePrefixType.PLAGUE);
    }

    public onSelect(
        combo: Combo,
        result: ScoreResult,
        rolledDice: RolledDice,
        index: number,
        data: FarkleData
    ): void {

        let participated = false;

        for (const c of result.combinations) {
            if (c.usedIndexes.indexOf(index) !== -1) {
                participated = true;
                break;
            }
        }

        if (!participated) return;
        combo.score -= 100;

        const combatant = data?.combatant as BaseCombatant;
        if (!combatant) return;
        const poisonDamage = combo.score * 10;

        combatant.addDebuff("poison", poisonDamage, 3);
    }
}
