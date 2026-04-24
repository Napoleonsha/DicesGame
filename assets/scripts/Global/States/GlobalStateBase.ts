import { AbstractState, AbstractTrigger } from "../../StateMachine/Base";
import { GlobalData } from "../GlobalData";

export abstract class GlobalStateBase extends AbstractState<GlobalData> {
    public abstract Evaluate(
        abortSignal?: AbortSignal,
    ): AbstractTrigger<GlobalData> | Promise<AbstractTrigger<GlobalData>>;
}
