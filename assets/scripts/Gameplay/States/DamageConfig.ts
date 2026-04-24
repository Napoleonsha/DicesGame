import { _decorator } from "cc";
const { ccclass, property } = _decorator;

@ccclass("DamageConfig")
export class DamageConfig {

    @property({
        tooltip: "How many score points equal 1 damage"
    })
    scoreToDamageRatio: number = 50;

    @property({
        tooltip: "Minimum damage player can deal"
    })
    minPlayerDamage: number = 1;

    @property({
        tooltip: "Maximum damage (0 = unlimited)"
    })
    maxPlayerDamage: number = 0;

}