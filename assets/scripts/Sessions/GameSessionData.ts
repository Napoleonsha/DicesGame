import { HierarchicalContext } from "../Global/HierarchicalContext";
import { AbstractStateMachineData } from "../StateMachine/Base";

type DataCtor<T extends GameSessionData> = (new () => T) & {
    create(init?: Partial<T>): T;
};

export class GameSessionData extends AbstractStateMachineData {
    public readonly context: HierarchicalContext = null;
    private _sessionScore: number = 0;

    protected projectTo<T extends GameSessionData>(Ctor: DataCtor<T>): T {
        const projectedData = Ctor.create();
        const projectedKeys = Object.keys(projectedData) as (keyof T)[];

        for (const key of projectedKeys) {
            (projectedData as any)[key] = (this as any)[key];
        }

        return projectedData;
    }
}