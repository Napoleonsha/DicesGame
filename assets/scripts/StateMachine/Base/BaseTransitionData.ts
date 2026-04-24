import { AbstractStateMachineData } from "./AbstractStateMachineData";
import { AbstractTransitionData } from "./AbstractTransitionData";
import { AbstractTrigger } from "./AbstractTrigger";
import { $ANY, $EXIT, StateConstructor } from "./BaseStateMachine";

type ValidStateCtor<T extends AbstractStateMachineData> =
    | StateConstructor<T>
    | typeof $ANY
    | typeof $EXIT;

type ValidFromState<T extends AbstractStateMachineData> = StateConstructor<T> | typeof $ANY;
type ValidToState<T extends AbstractStateMachineData> = StateConstructor<T> | typeof $EXIT;

export type TransitionTuple<T extends AbstractStateMachineData> = [
    from: ValidFromState<T>,
    to: ValidToState<T>,
    trigger: AbstractTrigger<T>
];

export class BaseTransitionData<T extends AbstractStateMachineData> extends AbstractTransitionData<T>{

    private _data: Map<StateConstructor<T> , Map<AbstractTrigger<T>, StateConstructor<T> >> = new Map();

    constructor() {
        super();
        this._data = new Map();
    }

    public Add(from: StateConstructor<T> , to: StateConstructor<T> , trigger: AbstractTrigger<T>){

        let transitions = this._data.get(from);

        if (!transitions) {
            transitions = new Map<AbstractTrigger<T>, StateConstructor<T> >();
            this._data.set(from, transitions);
        }

        transitions.set(trigger, to);
    }

    public Get(): Map<StateConstructor<T> , Map<AbstractTrigger<T>, StateConstructor<T> >>{
        const result = new Map<StateConstructor<T> , Map<AbstractTrigger<T>, StateConstructor<T> >>();

        for (const [from, transitions] of this._data) {
            result.set(from, new Map(transitions));
        }

        return result;
    }

    static FromMap<T extends AbstractStateMachineData>(source: Map<StateConstructor<T> , Map<AbstractTrigger<T>, StateConstructor<T> >>): BaseTransitionData<T> {
        const data = new BaseTransitionData<T>();
        for (const [from, transitions] of source) {
            data._data.set(from, new Map(transitions));
        }
        return data;
    }

    static FromTable<T extends AbstractStateMachineData>(tuples: TransitionTuple<T>[]): BaseTransitionData<T> {
        const data = new BaseTransitionData<T>();
        for (const [from, to, trigger] of tuples) {
            data.Add(from, to, trigger);
        }
        return data;
    }
}
