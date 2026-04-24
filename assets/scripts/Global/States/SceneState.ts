import { Component, director, log } from "cc";
import { GlobalData } from "../GlobalData";
import { AbstractState } from "../../StateMachine/Base";
import { GlobalStateBase } from "./GlobalStateBase";
import { GlobalTriggerBase, OpenGameplayTrigger, OpenGameSessionTrigger, OpenMenuTrigger } from "../GlobalTriggers";
import { EGlobalScene } from "../Constants/EGlobalScene";
import { HierarchicalContext } from "../HierarchicalContext";

export abstract class SceneState extends GlobalStateBase {
    protected stateName: string = "";
    protected sceneContext: HierarchicalContext | null = null;
    protected resolvePromise: (trigger: GlobalTriggerBase) => void;

    private readonly sceneConfigs = [
        { trigger: OpenMenuTrigger, scene: EGlobalScene.Menu, name: 'Menu' },
        { trigger: OpenGameSessionTrigger, scene: EGlobalScene.GameSession, name: 'GameSession' },
        { trigger: OpenGameplayTrigger, scene: EGlobalScene.Gameplay, name: 'Gameplay' },
    ];

    private readonly sceneToConfig = new Map(
        this.sceneConfigs.map(config => [config.scene, config])
    );

    async Enter(data: GlobalData, signal: AbortSignal): Promise<void> {
        log(`Entering global state: ${this.stateName}`);

        // init bootstraper
        // data.context
        // create new context

        await super.Enter(data, signal);

        this.initBootstrapper();

        await this.onSceneEnter(data, signal);
    }

    public Evaluate(abortSignal?: AbortSignal): Promise<GlobalTriggerBase> {
        return new Promise((resolve) => {
            this.resolvePromise = resolve;
        });
    }

    async Exit(): Promise<GlobalData> {
        log(`Exiting global state: ${this.stateName}`);

        await super.Exit();
        await this.onSceneExit();

        this.sceneContext?.destroy();
        this.sceneContext = null;
        
        this.resolvePromise = null;

        return this.data;
    }

    protected abstract onSceneEnter(data: GlobalData, signal: AbortSignal): Promise<void>;
    protected abstract onSceneExit(): Promise<void>;
    protected abstract initBootstrapper(): void;

    protected loadScene(scene: EGlobalScene): Promise<GlobalTriggerBase> {
        return new Promise((resolve) => {
            const config = this.sceneToConfig.get(scene);

            director.loadScene(config.name, () => {
                this.data.currentScene = director.getScene().name;
                this.resolvePromise(config.trigger);
            })
        });
    }

    findFirstObjectOfType<T extends Component>(type: any): T | null {
        const scene = director.getScene();
        if (!scene) return null;
        
        const components = scene.getComponentsInChildren(type);
        return components.length > 0 ? components[0] as T : null;
    }
}