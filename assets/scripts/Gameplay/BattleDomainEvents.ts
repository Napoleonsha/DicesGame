import { DomainEventBase } from "../Domain";
import type { GameplayData } from "./GameplayData";
import type { ICombatant } from "./PlayerAndEnemies/ICombatant";

abstract class BattleDomainEventBase extends DomainEventBase<GameplayData> {}

export class BattlePreparedEvent extends BattleDomainEventBase {}
export class TurnStartedEvent extends BattleDomainEventBase {}
export class CombatantAttackedEvent extends BattleDomainEventBase {
    public attacker: ICombatant = null;
    public target: ICombatant = null;
}

export class DamageAppliedEvent extends BattleDomainEventBase {
    public target: ICombatant = null;
    public damage = 0;
    public source: ICombatant | null = null;
}

export class BattleFinishedEvent extends BattleDomainEventBase {}

export type BattleDomainEvent =
    | BattlePreparedEvent
    | TurnStartedEvent
    | CombatantAttackedEvent
    | DamageAppliedEvent
    | BattleFinishedEvent;
