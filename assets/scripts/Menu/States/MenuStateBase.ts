import { AbstractState, AbstractTrigger } from "../../StateMachine/Base";
import { MenuData } from "../MenuData";

export abstract class MenuStateBase extends AbstractState<MenuData> {
    public abstract Evaluate(abortSignal?: AbortSignal): AbstractTrigger<MenuData> | Promise<AbstractTrigger<MenuData>>;
}