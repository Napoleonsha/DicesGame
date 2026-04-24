import { _decorator, Button, Component } from "cc";
import { CustomEvent, IReadonlyEvent } from "../../CustomEvent";
const { ccclass, property } = _decorator;

@ccclass("FarklePopup")
export class FarklePopup extends Component {
    @property(Button)
    private rerollButton: Button = null;

    @property(Button)
    private continueButton: Button = null;

    private readonly _rerollButtonClicked = new CustomEvent<[]>();
    public get rerollButtonClicked(): IReadonlyEvent<[]> {
        return this._rerollButtonClicked?.asReadonly();
    }

    private readonly _continueButtonClicked = new CustomEvent<[]>();
    public get continueButtonClicked(): IReadonlyEvent<[]> {
        return this._continueButtonClicked?.asReadonly();
    }

    protected onLoad(): void {
        this.hide();
    }

    protected onEnable(): void {
        this.rerollButton.node.on(Button.EventType.CLICK, this.handleRerollClicked, this);
        this.continueButton.node.on(Button.EventType.CLICK, this.handleContinueClicked, this);
    }

    protected onDisable(): void {
        this.rerollButton.node.off(Button.EventType.CLICK, this.handleRerollClicked, this);
        this.continueButton.node.off(Button.EventType.CLICK, this.handleContinueClicked, this);
    }

    public show(): void {
        this.enabled = true;
        this.node.active = true;
        const parent = this.node.parent;
        if (parent) {
            this.node.setSiblingIndex(parent.children.length - 1);
        }
    }

    public hide(): void {
        this.node.active = false;
        this.enabled = false;
    }

    private handleRerollClicked(): void {
        this._rerollButtonClicked.emit();
    }

    private handleContinueClicked(): void {
        this._continueButtonClicked.emit();
    }
}
