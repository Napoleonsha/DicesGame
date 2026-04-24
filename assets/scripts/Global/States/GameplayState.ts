import { GlobalData } from "../GlobalData";
import { SceneState } from "./SceneState";
import { GameplayBootstrapper } from "../../Gameplay/GameplayBootstrapper";
import { HierarchicalContext } from "../HierarchicalContext";

export class GameplayState extends SceneState {
    protected stateName: string = 'Gameplay';

    protected onSceneEnter(data: GlobalData, signal: AbortSignal): Promise<void> {
        return Promise.resolve();
    }

    protected onSceneExit(): Promise<void> {
        return Promise.resolve();
    }

    protected initBootstrapper(): void {
        const bootstrapper = this.findFirstObjectOfType<GameplayBootstrapper>(GameplayBootstrapper);
        if(bootstrapper) {
            this.sceneContext = new HierarchicalContext(this.data.context);
            bootstrapper.initialization(this.sceneContext, this.loadScene.bind(this));
        }
    }
}
