import { _decorator } from "cc";
import { DiceEffect } from "../Effects/DiceEffect";

const { ccclass, property } = _decorator;

@ccclass("DiceSideValue")
export class DiceSideValue {

    @property({
        tooltip: "Score value used in Farkle calculation"
    })
    public score: number = 0;

    @property({
        type: [DiceEffect],
        tooltip: "Effects applied when this side is used"
    })
    public effects: DiceEffect[] = [];

}
