import { GlobalData } from "../GlobalData";
import { GlobalTriggerBase, OpenGameSessionTrigger } from "../GlobalTriggers";
import { SceneState } from "./SceneState";
import { EGlobalScene } from "../Constants/EGlobalScene";

export class EntryPointState extends SceneState {
    protected stateName: string = 'EntryPoint';

    protected onSceneEnter(data: GlobalData, signal: AbortSignal): Promise<void> {
        return Promise.resolve();
    }
    
    public Evaluate(abortSignal?: AbortSignal): Promise<GlobalTriggerBase> {
        return new Promise((resolve) => {
            this.resolvePromise = resolve;
            this.loadScene(EGlobalScene.Menu);
        });
    }

    protected onSceneExit(): Promise<void> {
        return Promise.resolve();
    }

    protected initBootstrapper(): void {
    }
}
