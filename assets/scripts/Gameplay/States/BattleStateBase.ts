import { AbstractTrigger } from "../../StateMachine/Base";
import { DomainState } from "../../Domain";
import type { BattleDomainEvent } from "../BattleDomainEvents";
import type { BattleInputRequest } from "../BattleInputRequests";
import { GameplayData } from "../GameplayData";

export abstract class BattleStateBase extends DomainState<
    GameplayData,
    BattleDomainEvent,
    BattleInputRequest
> {
    public abstract Evaluate(
        abortSignal?: AbortSignal,
    ): AbstractTrigger<GameplayData> | Promise<AbstractTrigger<GameplayData>>;
}
