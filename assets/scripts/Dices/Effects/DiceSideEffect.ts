import { _decorator } from "cc";
import { DiceEffect } from "./DiceEffect";
import { BaseCombatant } from "../../Gameplay/PlayerAndEnemies/BaseCombatant";

const { ccclass } = _decorator;

@ccclass("DiceSideEffect")
export abstract class DiceSideEffect extends DiceEffect {

    public abstract apply(
        owner: BaseCombatant,
        target: BaseCombatant,
        value: number
    ): void;

}



