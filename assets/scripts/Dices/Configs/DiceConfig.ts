import { _decorator, Component, Prefab } from "cc";
import { DicePrefixMeta } from "./DicePrefixMeta";
import { DiceBaseMeta } from "./DiceBaseMeta";
import { DiceSuffixMeta } from "./DiceSuffixMeta";

const { ccclass, property } = _decorator;

@ccclass("DiceConfig")
export class DiceConfig extends Component {
    @property(Prefab)
    public diceBasePrefab: Prefab;

    @property([DicePrefixMeta])
    public prefixes: DicePrefixMeta[] = [];

    @property([DiceBaseMeta])
    public bases: DiceBaseMeta[] = [];

    @property([DiceSuffixMeta])
    public suffixes: DiceSuffixMeta[] = [];
}
