import { _decorator, Component, Node, EventTouch, Vec3 } from "cc";

const { ccclass } = _decorator;

@ccclass("InventoryDiceDrag")
export class InventoryDiceDrag extends Component {

    public diceId: string = "";

    private _startPos: Vec3 = new Vec3();
    private _dropped: boolean = false;

    onLoad() {
        this.node.on(Node.EventType.TOUCH_START, this.onStart, this);
        this.node.on(Node.EventType.TOUCH_MOVE, this.onMove, this);
        this.node.on(Node.EventType.TOUCH_END, this.onEnd, this);
    }

    private onStart() {
        this._startPos.set(this.node.position);
        this._dropped = false;
    }

    private onMove(event: EventTouch) {
        const delta = event.getUIDelta();

        this.node.setPosition(
            this.node.position.x + delta.x,
            this.node.position.y + delta.y
        );
    }

    public markDropped() {
        this._dropped = true;
    }

    private onEnd() {
        if (!this._dropped) {
            this.node.setPosition(this._startPos);
        }
    }
}