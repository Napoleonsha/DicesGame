export abstract class AbstractStateMachine<T>{
    public abstract Execute(): T | Promise<T>;
    protected abstract DoAction(trigger: any): any | T | Promise<any | T>;
    protected abstract GetNextState(state: any, action: any): any;
}


