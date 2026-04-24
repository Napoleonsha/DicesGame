import { _decorator, Component, Node, Label, EventTouch, Vec3 } from "cc";
import { InventoryItem } from "./InventoryItem";
import { Deck } from "./Deck";
const { ccclass, property } = _decorator;

@ccclass("InventoryView")
export class InventoryView extends Component {
    @property(Node)
    public itemsContainer: Node = null;

    public refresh(inventory: InventoryItem[], deck: Deck) {
        this.itemsContainer.removeAllChildren();

        inventory.forEach((item) => {
            const node = new Node(item.diceId);
            const label = node.addComponent(Label);
            label.string = item.diceId;
            node.setPosition(new Vec3(0, 0, 0));
            let startPos = new Vec3();

            node.on(Node.EventType.TOUCH_START, (event: EventTouch) => {
                startPos = node.position.clone();
                node.setSiblingIndex(this.itemsContainer.children.length); 
            });

            node.on(Node.EventType.TOUCH_MOVE, (event: EventTouch) => {
                const delta = event.getDelta();
                node.setPosition(node.position.add3f(delta.x, delta.y, 0));
            });

            node.on(Node.EventType.TOUCH_END, (event: EventTouch) => {
                if (!deck.hasDice(item.diceId) && deck.size < deck.maxSize) {
                    deck.addDice(item.diceId);
                }
                node.setPosition(startPos);
            });
            this.itemsContainer.addChild(node);
        });
    }
}