import { error } from "cc";
import { validateStates } from "../Helpers/SMUtils";
import { AbstractState } from "./AbstractState";
import { AbstractStateMachine } from "./AbstractStateMachine";
import { AbstractStateMachineData } from "./AbstractStateMachineData";
import { AbstractTransitionData } from "./AbstractTransitionData";
import { AbstractTrigger } from "./AbstractTrigger";

export type StateConstructor<T extends AbstractStateMachineData> =
  new (...args: any[]) => AbstractState<T>;

export class BaseStateMachine<T extends AbstractStateMachineData> extends AbstractStateMachine<T>{
    private _transitions: Map<StateConstructor<T> | InternalFromState, Map<AbstractTrigger<T>, StateConstructor<T> | InternalToState>> = new Map();
    private _states: AbstractState<T>[] = [];
    private _startData: T = null;
    private _currentState: AbstractState<T> = null;
    private _abortController: AbortController;

    private _stateInstancesByClass: Map<StateConstructor<T> | InternalState<T>, AbstractState<T> | InternalState<T>> = new Map();

    public constructor(
        states: AbstractState<T>[],
        transitionData: AbstractTransitionData<T>,
        data: T,
        parentSignal?: AbortSignal
    ){
        super();
        const transitions = transitionData.Get();
        this._states = states;
        this._transitions = transitions;
        this._startData = data;

        for (const state of states) {
            this._stateInstancesByClass.set(state.constructor as StateConstructor<T>, state);
        }

        this._abortController = new AbortController();

        if (parentSignal) {
            if (parentSignal.aborted) {
                this._abortController.abort();
            } else {
                parentSignal.addEventListener(
                    "abort",
                    () => this._abortController.abort(),
                    { once: true }
                );
            }
        }
    }

    public get abortSignal(): AbortSignal {
        return this._abortController.signal;
    }

    public cancel(): void {
        this._abortController.abort();
    }

    public async Execute(): Promise<T> {
        let result: AbstractTrigger<T> | T | null = null;

        while (!(result as any)?.isStateMachineData) {
            if (this._abortController.signal.aborted) {
                throw new DOMException("Operation was aborted", "AbortError");
            }

            result = await this.DoAction(result as AbstractTrigger<T>);
        }

        return result as T;
    }

    protected CreateStateInstance(
        ctor: StateConstructor<T> | InternalState<T>
    ): AbstractState<T> {
        throw new Error("State creation is not supported in BaseStateMachine");
    }

    protected InitializeStates(
    stateClasses: (StateConstructor<T> | InternalState<T>)[]
    ) {
        for (const ctor of stateClasses) {
            const instance = this.CreateStateInstance(ctor);
            this._stateInstancesByClass.set(ctor, instance);
            this._states.push(instance);
        }
    }

    protected async DoAction(trigger: AbstractTrigger<T>): Promise<AbstractTrigger<T> | T>{
        if (this._abortController.signal.aborted) {
            throw new DOMException("Operation was aborted", "AbortError");
        }

        const data: T = this._currentState
            ? await this._currentState.Exit()
            : this._startData;

        const nextState: AbstractState<T> | InternalState<T> = this.GetNextState(this._currentState, trigger);

        // console.log(trigger, this._currentState, nextState?.constructor.name, data);

        if (nextState !== undefined && !(nextState instanceof $EXIT)) {

            if(nextState instanceof InternalState)
                throw error("Current state can not be internal!");

            this._currentState = nextState;

            await this._currentState?.Enter(data, this._abortController.signal);

            const evaluateResult = this._currentState?.EvaluateWithFinalize(this._abortController.signal);

            return evaluateResult instanceof Promise
                ? await evaluateResult
                : evaluateResult;
        }

        return data;
    }

    protected GetNextState(currentState: AbstractState<T> | InternalFromState | null, action: AbstractTrigger<T>): AbstractState<T> | InternalToState  {

        if(currentState instanceof ($EXIT))
            throw error("Can not transit from exit state!");

        if (!currentState && action === null) {
            return this._states[0];
        }

        const transitionsFromCurrent = this._transitions.get(currentState.constructor as StateConstructor<T>);

        let nextClass = transitionsFromCurrent?.get(action);

        if (!nextClass) {
            const anyTransitions = this._transitions.get($ANY as StateConstructor<T>);
            nextClass = anyTransitions?.get(action);
        }

        if (!nextClass) return undefined;

        if(nextClass instanceof ($ANY))
            throw error("Can not transit to any state!");

        return this._stateInstancesByClass.get(nextClass);
    }
}


export class InternalState<T> extends AbstractState<any>{
    public Evaluate(abortSignal?: AbortSignal): AbstractTrigger<any> | Promise<AbstractTrigger<any>> {
        throw new Error("Method not implemented.");
    }
}

export class InternalFromState extends InternalState<InternalData>{

}

export class InternalToState extends InternalState<InternalData>{

}

export class $ANY extends InternalFromState{}
export class $EXIT extends InternalToState{}

export class InternalData extends AbstractStateMachineData{};
