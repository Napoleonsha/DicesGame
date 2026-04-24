import { _decorator, Component, Node } from "cc";
const { ccclass } = _decorator;

@ccclass("DiceThrowerBase")
export abstract class DiceThrowerBase extends Component {
    abstract throwDice(dice: Node): Node;
}
