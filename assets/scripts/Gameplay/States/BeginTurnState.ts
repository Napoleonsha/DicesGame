import { AbstractTrigger } from "../../StateMachine/Base";
import { GameplayData } from "../GameplayData";
import { ToEndTurn, ToFarkleLoop } from "../GameplayTriggers";
import { TurnStartedEvent } from "../BattleDomainEvents";
import { BattleStateBase } from "./BattleStateBase";
import { EnemyCombatant } from "../PlayerAndEnemies/EnemyCombatant";

export class BeginTurnState extends BattleStateBase {
    public async Evaluate(): Promise<AbstractTrigger<GameplayData>> {
        await this.Emit(TurnStartedEvent, this.abortSignal);

        // For now enemy can only auto-damage
        if (this.data.combatant instanceof EnemyCombatant) {
            return ToEndTurn;
        }

        return ToFarkleLoop;
    }
}
