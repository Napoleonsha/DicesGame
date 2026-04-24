import { _decorator, Enum, Prefab, Texture2D } from "cc";
import { EDiceSuffixType } from "./EDiceSuffixType";
const { ccclass, property } = _decorator;

const DiceSuffixTypeEnum = Enum(EDiceSuffixType);

@ccclass("DiceSuffixMeta")
export class DiceSuffixMeta {
    @property({ type: DiceSuffixTypeEnum })
    public type: EDiceSuffixType = EDiceSuffixType.NONE;

    @property
    public name: string = "";

    @property(Texture2D)
    public texture: Texture2D = null;
}
