import { DomainEventBase } from "../../../Domain";
import type { FarkleScorePreviewSnapshot, FarkleSelectionSnapshot } from "./FarkleComboModels";
import type { FarkleData } from "./FarkleData";

abstract class FarkleDomainEventBase extends DomainEventBase<FarkleData> {}

export class BeginBattleEvent extends FarkleDomainEventBase {}
export class RollDicesStartedEvent extends FarkleDomainEventBase {}
export class DicesSelectionStartedEvent extends FarkleDomainEventBase {}
export class DicesSelectionFinishedEvent extends FarkleDomainEventBase {}
export class DiceSelectionUpdatedEvent extends FarkleDomainEventBase {
    public readonly selection: FarkleSelectionSnapshot;

    public constructor(data: FarkleData, stateName: string, selection: FarkleSelectionSnapshot) {
        super(data, stateName);
        this.selection = selection;
    }
}
export class ScoreAndRollEvent extends FarkleDomainEventBase {}
export class ScoreAndPassEvent extends FarkleDomainEventBase {}
export class FarkleEvent extends FarkleDomainEventBase {}
export class ScoreUpdatedEvent extends FarkleDomainEventBase {
    public readonly preview: FarkleScorePreviewSnapshot;

    public constructor(data: FarkleData, stateName: string, preview: FarkleScorePreviewSnapshot) {
        super(data, stateName);
        this.preview = preview;
    }
}

export type FarkleDomainEvent =
    | BeginBattleEvent
    | RollDicesStartedEvent
    | DicesSelectionStartedEvent
    | DicesSelectionFinishedEvent
    | DiceSelectionUpdatedEvent
    | ScoreUpdatedEvent
    | ScoreAndRollEvent
    | ScoreAndPassEvent
    | FarkleEvent;
