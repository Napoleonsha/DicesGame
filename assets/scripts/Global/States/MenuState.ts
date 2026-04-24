import { GlobalData } from "../GlobalData";
import { OpenGameSessionTrigger } from "../GlobalTriggers";
import { SceneState } from "./SceneState";
import { EGlobalScene } from "../Constants/EGlobalScene";
import { MenuBootstrapper } from "../../Menu/MenuBootstrapper";
import { HierarchicalContext } from "../HierarchicalContext";

export class MenuState extends SceneState {
    protected stateName: string = 'Menu';

    protected onSceneEnter(data: GlobalData, signal: AbortSignal): Promise<void> {
        return Promise.resolve();
    }
    
    protected onSceneExit(): Promise<void> {
        return Promise.resolve();
    }

    protected initBootstrapper(): void {
        const bootstrapper = this.findFirstObjectOfType<MenuBootstrapper>(MenuBootstrapper);
        if(bootstrapper) {
            this.sceneContext = new HierarchicalContext(this.data.context);
            bootstrapper.initialization(this.sceneContext, this.loadScene.bind(this));
        }
    }
}
