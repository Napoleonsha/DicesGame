import { DomainInputRequest } from "../../../Domain";
import type {
    FarklePopupContinueAction,
    FarklePopupRerollAction,
    RollAction,
    ScoreAndPassAction,
    ScoreAndRollAction,
    UpdateDiceSelectionAction,
} from "./FarkleInputActions";
import type { FarkleData } from "./FarkleData";

export class AwaitRollRequest extends DomainInputRequest<RollAction, FarkleData> {}

export type SelectDicesInputAction =
    | UpdateDiceSelectionAction
    | ScoreAndRollAction
    | ScoreAndPassAction;

export class SelectDicesRequest extends DomainInputRequest<SelectDicesInputAction, FarkleData> {}

export class AwaitFarkleDecisionRequest extends DomainInputRequest<
    FarklePopupRerollAction | FarklePopupContinueAction,
    FarkleData
> {}

export type FarkleInputRequest =
    | AwaitRollRequest
    | SelectDicesRequest
    | AwaitFarkleDecisionRequest;
