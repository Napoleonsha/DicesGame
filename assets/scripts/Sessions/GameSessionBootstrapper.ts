import { _decorator } from "cc";
import { BaseSceneBootstrapper } from "../Global/BaseSceneBootstrapper";
import { GameSessionLoop } from "./GameSessionLoop";
import { GameSessionData } from "./GameSessionData";
import { GameSessionView } from "./GameSessionView";
import { IReadonlyEvent } from "../CustomEvent";
import { EGlobalScene } from "../Global/Constants/EGlobalScene";
import { HierarchicalContext } from "../Global/HierarchicalContext";
import { DevDeckListView } from "Game/Dev/DevDeckListView";
import { InjectableComponentBase } from "Game/Global/InjectableComponentBase";
const { ccclass, property } = _decorator;

@ccclass("GameSessionBootstrapper")
export class GameSessionBootstrapper extends BaseSceneBootstrapper<GameSessionLoop, GameSessionData> {
    @property(GameSessionView)
    private gameSessionView: GameSessionView = null;

    @property([InjectableComponentBase])
    private objectsToInject: InjectableComponentBase[] = [];

    protected createFSM(context: HierarchicalContext): GameSessionLoop {
        const fsm = new GameSessionLoop();
        fsm.execute(context);
        return fsm;
    }

    protected initContext(context: HierarchicalContext) {
        context.register(this.gameSessionView);

        for (const injectTarget of this.objectsToInject) {
            injectTarget.inject(context);
        }
    }

    protected getNavigationEvent(): IReadonlyEvent<[EGlobalScene]> | null {
        return this.gameSessionView.onSetSceneClicked || null;
    }
}
