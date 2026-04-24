import { AbstractStateMachineData } from "../StateMachine/Base";
import type { HierarchicalContext } from "../Global/HierarchicalContext";
import { ICombatant } from "./PlayerAndEnemies/ICombatant";
import { FarkleLoopResult } from "./States/Farkle/FarkleLoopResult";

export interface BattleDeckDie {
    slotId: string;
    diceId: string;
}

export class GameplayData extends AbstractStateMachineData {
    public readonly context: HierarchicalContext = null;
    public readonly battleDeck: ReadonlyArray<BattleDeckDie> = [];
    public player: ICombatant;
    public enemy: ICombatant;
    public combatant: ICombatant;
    public opponent: ICombatant;
    public result: FarkleLoopResult = null;

    public get maxDicesOnFieldAmount(): number {
        return this.battleDeck.length;
    }
}
