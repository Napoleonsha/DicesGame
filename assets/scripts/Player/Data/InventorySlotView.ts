import { _decorator, Component, Node } from "cc";
import { InventoryDiceDrag } from "./InventoryDiceDrag";

const { ccclass, property } = _decorator;

@ccclass("InventorySlotView")
export class InventorySlotView extends Component {

    @property(Node)
    diceNode: Node = null;

    start() {
        const drag = this.diceNode.getComponent(InventoryDiceDrag);

        if (drag) {
            drag.diceId = "starter-dice-0";
        }
    }
}