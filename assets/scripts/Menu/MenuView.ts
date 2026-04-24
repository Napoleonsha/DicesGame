import { _decorator, Button, Component, Node, Label } from "cc";
import { CustomEvent, IReadonlyEvent } from "../CustomEvent";
import { EGlobalScene } from "../Global/Constants/EGlobalScene";
const { ccclass, property } = _decorator;

@ccclass("MenuView")
export class MenuView extends Component {
    @property(Button)
    private startGameSessionButton: Button = null;

    private _onSetSceneClicked = new CustomEvent<[EGlobalScene]>();
    
    public get onSetSceneClicked(): IReadonlyEvent<[EGlobalScene]> {
        return this._onSetSceneClicked?.asReadonly();
    }

    protected onEnable(): void {
        this.startGameSessionButton.node.on(Button.EventType.CLICK, this.handleStartGameSession, this);
    }

    protected onDisable(): void {
        this.startGameSessionButton.node.off(Button.EventType.CLICK, this.handleStartGameSession, this);
    }

    private handleStartGameSession(): void {
        this._onSetSceneClicked.emit(EGlobalScene.GameSession);
    }
}