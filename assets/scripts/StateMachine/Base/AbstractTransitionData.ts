import { AbstractStateMachineData } from "./AbstractStateMachineData";
import { AbstractTrigger } from "./AbstractTrigger";
import { StateConstructor } from "./BaseStateMachine";

export abstract class AbstractTransitionData<T extends AbstractStateMachineData> {
    abstract Add(from: StateConstructor<T>, to: StateConstructor<T>, trigger: AbstractTrigger<T>): void;
    abstract Get(): Map<StateConstructor<T>, Map<AbstractTrigger<T>, StateConstructor<T>>>;
}
