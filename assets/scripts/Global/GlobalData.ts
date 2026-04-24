import { AbstractStateMachineData } from "../StateMachine/Base";
import { HierarchicalContext } from "./HierarchicalContext";
import { EGlobalScene } from "./Constants/EGlobalScene";

type DataCtor<T extends GlobalData> = (new () => T) & {
    create(init?: Partial<T>): T;
};

export class GlobalData extends AbstractStateMachineData {
    public readonly context: HierarchicalContext = null;
    public currentScene: string | null = null;
    public nextScene: EGlobalScene | null = null;
    public sceneParams: Record<string, any> = {};

    private sceneResults: Map<string, any> = new Map();

    public toGlobalData(): GlobalData {
        return this.projectTo(GlobalData);
    }

    public setSceneResult(sceneName: string, result: any): void {
        this.sceneResults.set(sceneName, result);
    }

    protected projectTo<T extends GlobalData>(Ctor: DataCtor<T>): T {
        const projectedData = Ctor.create();
        const projectedKeys = Object.keys(projectedData) as (keyof T)[];

        for (const key of projectedKeys) {
            (projectedData as any)[key] = (this as any)[key];
        }

        return projectedData;
    }
}
