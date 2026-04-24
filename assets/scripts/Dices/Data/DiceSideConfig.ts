import { _decorator } from "cc";
import { DiceSideEffect } from "../Effects/DiceSideEffect";

const { ccclass, property } = _decorator;

@ccclass("DiceSideConfig")
export class DiceSideConfig {

    @property
    score: number = 0;

    @property({ type: [DiceSideEffect] })
    effects: DiceSideEffect[] = [];

}