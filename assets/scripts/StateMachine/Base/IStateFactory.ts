import { AbstractState } from "./AbstractState";
import { AbstractStateMachineData } from "./AbstractStateMachineData";

export interface IStateFactory<TData extends AbstractStateMachineData> {
    create<TState extends AbstractState<TData>>(
        ctor: new (...args: any[]) => TState
    ): TState;
}