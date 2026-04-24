import { _decorator, Enum, Texture2D } from "cc";
import { EDiceBaseType } from "./EDiceBaseType";
const { ccclass, property } = _decorator;

const DiceBaseTypeEnum = Enum(EDiceBaseType);

@ccclass("DiceBaseMeta")
export class DiceBaseMeta {
    @property({ type: DiceBaseTypeEnum })
    public type: EDiceBaseType = EDiceBaseType.NORMAL;

    @property
    public name: string = "Игральная";

    @property(Texture2D)
    public texture: Texture2D = null;
}
