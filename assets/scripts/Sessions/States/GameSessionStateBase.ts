import { AbstractState, AbstractTrigger } from "../../StateMachine/Base";
import { GameSessionData } from "../GameSessionData";

export abstract class GameSessionStateBase extends AbstractState<GameSessionData> {
    public abstract Evaluate(abortSignal?: AbortSignal): AbstractTrigger<GameSessionData> | Promise<AbstractTrigger<GameSessionData>>;
}