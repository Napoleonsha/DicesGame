import { DomainActionBase } from "../../../Domain";
import type { DiceRuntimeId } from "../../../Dices";

export abstract class FarkleInputAction extends DomainActionBase {}

export class RollAction extends FarkleInputAction {}

export class UpdateDiceSelectionAction extends FarkleInputAction {
    public readonly selectedDiceIds: ReadonlyArray<DiceRuntimeId>;

    public constructor(selectedDiceIds: ReadonlyArray<DiceRuntimeId>) {
        super();
        this.selectedDiceIds = selectedDiceIds;
    }
}

export class ScoreAndRollAction extends FarkleInputAction {}

export class ScoreAndPassAction extends FarkleInputAction {}

export class FarklePopupRerollAction extends FarkleInputAction {}

export class FarklePopupContinueAction extends FarkleInputAction {}
