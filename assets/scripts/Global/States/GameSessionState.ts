import { SceneState } from './SceneState';
import { GlobalData } from '../GlobalData';
import { EGlobalScene } from '../Constants/EGlobalScene';
import { OpenGameplayTrigger, OpenMenuTrigger } from '../GlobalTriggers';
import { GameSessionBootstrapper } from '../../Sessions/GameSessionBootstrapper';
import { HierarchicalContext } from '../HierarchicalContext';

export class GameSessionState extends SceneState {
    protected stateName: string = 'GameSession';

    protected onSceneEnter(data: GlobalData, signal: AbortSignal): Promise<void> {
        return Promise.resolve();
    }

    protected onSceneExit(): Promise<void> {
        return Promise.resolve();
    }

    protected initBootstrapper(): void {
        const bootstrapper = this.findFirstObjectOfType<GameSessionBootstrapper>(GameSessionBootstrapper);
        if(bootstrapper) {
            this.sceneContext = new HierarchicalContext(this.data.context);
            bootstrapper.initialization(this.sceneContext, this.loadScene.bind(this));
        }
    }
}
