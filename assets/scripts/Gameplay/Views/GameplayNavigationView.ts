import { _decorator, Button, Component, Node, Label } from "cc";
import { EGlobalScene } from "../../Global/Constants/EGlobalScene";
import { IReadonlyEvent, CustomEvent } from "../../CustomEvent";
const { ccclass, property } = _decorator;

@ccclass("GameplayNavigationView")
export class GameplayNavigationView extends Component {
    @property(Button)
    private backToGameSessionButton: Button = null;

    private _onSetSceneClicked = new CustomEvent<[EGlobalScene]>();
    
    public get onSetSceneClicked(): IReadonlyEvent<[EGlobalScene]> {
        return this._onSetSceneClicked?.asReadonly();
    }

    protected onEnable(): void {
        this.backToGameSessionButton.node.on(Button.EventType.CLICK, this.handleStartGameSession, this);
    }

    protected onDisable(): void {
        this.backToGameSessionButton.node.off(Button.EventType.CLICK, this.handleStartGameSession, this);
    }

    private handleStartGameSession(): void {
        this._onSetSceneClicked.emit(EGlobalScene.GameSession);
    }
}