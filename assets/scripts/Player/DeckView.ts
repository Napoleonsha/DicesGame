import { _decorator, Component, Node, Label } from "cc";
import { Deck } from "./Deck";

const { ccclass, property } = _decorator;

@ccclass("DeckView")
export class DeckView extends Component {

    @property([Node])
    public slots: Node[] = [];

    start() {
        const profile = window["gameContext"]?.resolve("PlayerProfile");

        if (!profile) {
            console.error("PlayerProfile not found");
            return;
        }

        this.refresh(profile.deck);
    }

    public refresh(deck: Deck) {
        const dices = deck.getAllDices();

        for (let i = 0; i < this.slots.length; i++) {
            const label = this.slots[i].getComponent(Label);
            if (!label) continue;

            const dice = dices[i];
            label.string = dice ? dice.diceId : "Empty";
        }
    }
}