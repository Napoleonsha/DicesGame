import { _decorator, Component, log } from "cc";
import { IFSMRunner } from "./IFSMRunner";
import { EGlobalScene } from "./Constants/EGlobalScene";
import { IReadonlyEvent } from "../CustomEvent";
import { HierarchicalContext } from "./HierarchicalContext";
const { ccclass } = _decorator;

@ccclass("BaseSceneBootstrapper")
export abstract class BaseSceneBootstrapper<TFSM extends IFSMRunner<TData>, TData = void> extends Component {
    protected fsm: TFSM | null = null;
    protected context: HierarchicalContext | null = null;

    protected abstract initContext(context: HierarchicalContext): void;
    protected abstract createFSM(context: HierarchicalContext): TFSM;
    protected abstract getNavigationEvent(): IReadonlyEvent<[EGlobalScene]> | null;

    private navigateToScene: (scene: EGlobalScene) => void;

    private handleNavigation = (scene: EGlobalScene) => {
        this.dispose();
        this.navigateToScene(scene);
    };

    public initialization(context: HierarchicalContext, navigateToScene: (scene: EGlobalScene) => void) {
        this.context = context;
        this.initContext(this.context);

        this.navigateToScene = navigateToScene;

        this.fsm = this.createFSM(this.context);

        const navEvent = this.getNavigationEvent();
        if (navEvent) {
            navEvent.on(this.handleNavigation, this);
        }
    }

    // If we using onDestroy - Node event loop - Cocos already cleared all scene
    protected dispose() {
        const navEvent = this.getNavigationEvent();

        if (navEvent) {
            navEvent.off(this.handleNavigation, this);
        }

        if (this.fsm) {
            this.fsm.dispose();
            this.fsm = null;
        }
    }
}
