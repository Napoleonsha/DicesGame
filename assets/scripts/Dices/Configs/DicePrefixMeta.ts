import { _decorator, Color, Enum, Texture2D } from "cc";
import { EDicePrefixType } from "./EDicePrefixType";
const { ccclass, property } = _decorator;

const DicePrefixTypeEnum = Enum(EDicePrefixType);

@ccclass("DicePrefixMeta")
export class DicePrefixMeta {
    @property({ type: DicePrefixTypeEnum })
    public type: EDicePrefixType = EDicePrefixType.NONE;

    @property
    public name: string = "";

    @property(Color)
    public color: Color = new Color(255, 255, 255);

    @property(Texture2D)
    public texture: Texture2D = null;
}
