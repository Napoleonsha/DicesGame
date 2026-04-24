import { _decorator } from "cc";
const { ccclass, property } = _decorator;

@ccclass("CombatantConfig")
export class CombatantConfig {

    @property
    name: string = "Combatant";

    @property
    maxHealth: number = 100;

    @property
    attackModifier: number = 1;

    @property
    autoDamage: number = 10;

}