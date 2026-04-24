import { _decorator, Button, Component, Node, Label } from "cc";
import { CustomEvent, IReadonlyEvent } from "../CustomEvent";
import { EGlobalScene } from "../Global/Constants/EGlobalScene";
const { ccclass, property } = _decorator;

@ccclass("GameSessionView")
export class GameSessionView extends Component {
    @property(Button)
    private startGameButton: Button = null;

    @property(Button)
    private backToMenuButton: Button = null;

    private _onSetSceneClicked = new CustomEvent<[EGlobalScene]>();
    
    public get onSetSceneClicked(): IReadonlyEvent<[EGlobalScene]> {
        return this._onSetSceneClicked?.asReadonly();
    }

    protected onEnable(): void {
        this.startGameButton.node.on(Button.EventType.CLICK, this.handleStartGame, this);
        this.backToMenuButton.node.on(Button.EventType.CLICK, this.handleBackToMenu, this);
    }

    protected onDisable(): void {
        this.startGameButton.node.off(Button.EventType.CLICK, this.handleStartGame, this);
        this.backToMenuButton.node.off(Button.EventType.CLICK, this.handleBackToMenu, this);
    }

    private handleStartGame(): void {
        this._onSetSceneClicked.emit(EGlobalScene.Gameplay);
    }

    private handleBackToMenu(): void {
        this._onSetSceneClicked.emit(EGlobalScene.Menu);
    }
}