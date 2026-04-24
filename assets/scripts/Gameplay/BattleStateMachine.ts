import { $EXIT, BaseTransitionData } from "../StateMachine/Base";
import { DomainBaseStateMachine, DomainBus, DomainEventBus, DomainPortKey } from "../Domain";
import type { BattleDomainEvent } from "./BattleDomainEvents";
import { DamageAppliedEvent } from "./BattleDomainEvents";
import { type BattleDeckDie, GameplayData } from "./GameplayData";
import { HierarchicalContext } from "../Global/HierarchicalContext";
import { ToBeginTurn, ToEndTurn, ToExit, ToFarkleLoop } from "./GameplayTriggers";
import type { BattleInputRequest } from "./BattleInputRequests";
import { GameplayContextKeys } from "./GameplayContextKeys";
import { DamageService, type DamageServicePayload } from "./PlayerAndEnemies/DamageService";
import { BeginTurnState, EndTurnState, FarkleLoopState, PrepareState } from "./States";

export const BattleDomainPortKey = new DomainPortKey<
    GameplayData,
    BattleDomainEvent,
    BattleInputRequest
>("BattleStateMachine");

export class BattleStateMachine extends DomainBaseStateMachine<
    GameplayData,
    BattleDomainEvent,
    BattleInputRequest
> {
    private readonly gameplayData: GameplayData;
    private unsubscribeDamageService: (() => void) | null = null;

    public constructor(
        context: HierarchicalContext,
        battleDeck: ReadonlyArray<BattleDeckDie>,
        bus: DomainBus,
        parentSignal?: AbortSignal,
    ) {
        const initialData = BattleStateMachine.createInitialData(context, battleDeck);

        super(
            BattleStateMachine.createStates(),
            BattleStateMachine.createTransitionData(),
            initialData,
            { key: BattleDomainPortKey, bus },
            parentSignal,
        );

        this.gameplayData = initialData;
        this.bindDamageService(context.resolve(GameplayContextKeys.damageService));
    }

    public override async Execute(): Promise<GameplayData> {
        try {
            return await super.Execute();
        } finally {
            this.unsubscribeDamageService?.();
            this.unsubscribeDamageService = null;
        }
    }

    private static createInitialData(
        context: HierarchicalContext,
        battleDeck: ReadonlyArray<BattleDeckDie>,
    ): GameplayData {
        return GameplayData.create({
            context,
            battleDeck: battleDeck.slice(),
        });
    }

    private static createStates() {
        return [new PrepareState(), new BeginTurnState(), new FarkleLoopState(), new EndTurnState()];
    }

    private static createTransitionData() {
        return BaseTransitionData.FromTable<GameplayData>([
            [PrepareState, BeginTurnState, ToBeginTurn],
            [BeginTurnState, FarkleLoopState, ToFarkleLoop],
            [BeginTurnState, EndTurnState, ToEndTurn],
            [FarkleLoopState, EndTurnState, ToEndTurn],
            [EndTurnState, BeginTurnState, ToBeginTurn],
            [EndTurnState, $EXIT, ToExit],
        ]);
    }

    private bindDamageService(damageService: DamageService | null): void {
        if (!damageService) {
            return;
        }

        this.unsubscribeDamageService = damageService.subscribe(this.handleDamageApplied, this);
    }

    private async handleDamageApplied(payload: DamageServicePayload): Promise<void> {
        const eventBus = this.domainEventBus as DomainEventBus<BattleDomainEvent>;
        await eventBus.emit(
            DamageAppliedEvent.create(this.gameplayData, this.constructor.name, payload),
            this.abortSignal,
        );
    }
}
