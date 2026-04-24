import { HierarchicalContext } from "../Global/HierarchicalContext";
import { AbstractStateMachineData } from "../StateMachine/Base";

type DataCtor<T extends MenuData> = (new () => T) & {
    create(init?: Partial<T>): T;
};

export class MenuData extends AbstractStateMachineData {
    public readonly context: HierarchicalContext = null;

    protected projectTo<T extends MenuData>(Ctor: DataCtor<T>): T {
        const projectedData = Ctor.create();
        const projectedKeys = Object.keys(projectedData) as (keyof T)[];

        for (const key of projectedKeys) {
            (projectedData as any)[key] = (this as any)[key];
        }

        return projectedData;
    }
}