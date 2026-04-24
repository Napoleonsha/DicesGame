import { $EXIT, BaseTransitionData } from "../../../StateMachine/Base";
import { DomainBaseStateMachine, DomainBus, DomainPortKey } from "../../../Domain";
import { GameplayData } from "../../GameplayData";
import { FarkleData } from "./FarkleData";
import type { FarkleDomainEvent } from "./FarkleDomainEvents";
import type { FarkleInputRequest } from "./FarkleInputRequests";
import { ToExit, ToFarkle, ToFinalize, ToRoll, ToScoreAndPass, ToScoreAndRoll, ToSelect } from "./FarkleTriggers";
import {
    FarkleState,
    FinalizeStep,
    FirstRollState,
    RollDicesState,
    ScoreAndPassState,
    ScoreAndRollState,
    SelectDicesState,
} from "./States";

export const FarkleDomainPortKey = new DomainPortKey<
    FarkleData,
    FarkleDomainEvent,
    FarkleInputRequest
>("FarkleStateMachine");

export class FarkleStateMachine extends DomainBaseStateMachine<
    FarkleData,
    FarkleDomainEvent,
    FarkleInputRequest
> {
    public constructor(gameplay: GameplayData, bus: DomainBus, parentSignal?: AbortSignal) {
        super(
            FarkleStateMachine.createStates(),
            FarkleStateMachine.createTransitionData(),
            FarkleStateMachine.createInitialData(gameplay),
            { key: FarkleDomainPortKey, bus },
            parentSignal,
        );
    }

    private static createInitialData(gameplay: GameplayData): FarkleData {
        return FarkleData.create({
            gameplay,
            context: gameplay.context,
            combatant: gameplay.combatant,
        });
    }

    private static createStates() {
        return [
            new FirstRollState(),
            new RollDicesState(),
            new SelectDicesState(),
            new ScoreAndRollState(),
            new ScoreAndPassState(),
            new FarkleState(),
            new FinalizeStep(),
        ];
    }

    private static createTransitionData() {
        return BaseTransitionData.FromTable<FarkleData>([
            [FirstRollState, RollDicesState, ToRoll],
            [RollDicesState, SelectDicesState, ToSelect],
            [RollDicesState, FarkleState, ToFarkle],
            [SelectDicesState, ScoreAndRollState, ToScoreAndRoll],
            [SelectDicesState, ScoreAndPassState, ToScoreAndPass],
            [ScoreAndRollState, RollDicesState, ToRoll],
            [ScoreAndPassState, FinalizeStep, ToFinalize],
            [FarkleState, RollDicesState, ToRoll],
            [FarkleState, FinalizeStep, ToFinalize],
            [FinalizeStep, $EXIT, ToExit],
        ]);
    }
}
