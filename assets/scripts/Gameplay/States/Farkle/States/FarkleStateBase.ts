import { DomainState } from "../../../../Domain";
import { AbstractTrigger } from "../../../../StateMachine/Base";
import type { IDiceRuntime } from "../../../../Dices";
import { FarkleData } from "../FarkleData";
import type { FarkleDomainEvent } from "../FarkleDomainEvents";
import type { FarkleInputRequest } from "../FarkleInputRequests";

export abstract class FarkleStateBase extends DomainState<
    FarkleData,
    FarkleDomainEvent,
    FarkleInputRequest
> {
    public abstract Evaluate(
        abortSignal?: AbortSignal,
    ): AbstractTrigger<FarkleData> | Promise<AbstractTrigger<FarkleData>>;

    /**
     * Helper to destroy all hanging rolled dice
     */
    public destroyHangingRolledDices(diceRuntime: IDiceRuntime) {
        if (this.data.rolled && this.data.rolled.length > 0) {
            if (!diceRuntime) {
                throw new Error("diceRuntime is not initialized");
            }

            const rolledDiceIds = this.data.rolled.map((rolledDice) => rolledDice.dice.runtimeId);
            diceRuntime.destroyDices(rolledDiceIds);
            this.data.rolled = [];
        }
    }

    protected hasCombatantDeath(): boolean {
        const playerAlive = this.data.gameplay.player?.isAlive() ?? true;
        const enemyAlive = this.data.gameplay.enemy?.isAlive() ?? true;
        return !playerAlive || !enemyAlive;
    }
}
