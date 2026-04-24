import { _decorator, Component, Node, UITransform } from "cc";
import { InventoryDiceDrag } from "./InventoryDiceDrag";
import { PlayerProfile } from "Game/Player/PlayerProfile";
import { DeckView } from "../DeckView";

const { ccclass } = _decorator;

@ccclass("DeckSlotDrop")
export class DeckSlotDrop extends Component {

    onLoad() {
        this.node.on(Node.EventType.TOUCH_END, this.onDropCheck, this);
    }

    private onDropCheck() {

        const draggables = this.node.scene.getComponentsInChildren(InventoryDiceDrag);

        for (const drag of draggables) {

            if (this.isOverlapping(drag.node)) {

                this.applyDice(drag.diceId);

                drag.markDropped();

                return;
            }
        }
    }

    private isOverlapping(other: Node): boolean {
        const a = this.node.getComponent(UITransform)!.getBoundingBoxToWorld();
        const b = other.getComponent(UITransform)!.getBoundingBoxToWorld();

        return a.intersects(b);
    }

    private applyDice(diceId: string) {

        const profile: PlayerProfile = window["gameContext"].resolve("PlayerProfile");

        if (!profile) {
            console.error("Profile not found");
            return;
        }
        profile.deck.clear();
        profile.deck.addDice(diceId);

        console.log("Deck updated:", diceId);
        const deckView = this.node.scene.getComponentInChildren(DeckView);

        if (deckView) {
            deckView.refresh(profile.deck);
        }
    }
}