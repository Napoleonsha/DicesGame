import { RequestSubscription } from "../../../Domain";
import type { IBindableToPort } from "../../../Domain/IBindableToPort";
import {
    FarklePopupContinueAction,
    FarklePopupRerollAction,
    RollAction,
    ScoreAndPassAction,
    ScoreAndRollAction,
} from "../../States/Farkle/FarkleInputActions";
import {
    AwaitFarkleDecisionRequest,
    AwaitRollRequest,
    SelectDicesRequest,
} from "../../States/Farkle/FarkleInputRequests";
import { FarkleIntents, type FarkleIntent } from "./FarkleIntent";
import type { IFarklePresentationPort } from "./IFarklePresentationPort";
import type { IFarkleEffectsView, IFarkleView } from "./IFarkleView";
import type { FarklePresenter } from "./FarklePresenter";

export class FarkleIntentHandler implements IBindableToPort<IFarklePresentationPort> {
    private readonly _view: IFarkleView;
    private readonly _effectsView: IFarkleEffectsView;
    private readonly _presenter: FarklePresenter;
    private readonly _rollRequest = new RequestSubscription(AwaitRollRequest);
    private readonly _selectDicesRequest = new RequestSubscription(SelectDicesRequest);
    private readonly _farkleDecisionRequest = new RequestSubscription(AwaitFarkleDecisionRequest);
    private _port: IFarklePresentationPort | null = null;

    public constructor(view: IFarkleView, effectsView: IFarkleEffectsView, presenter: FarklePresenter) {
        this._view = view;
        this._effectsView = effectsView;
        this._presenter = presenter;
    }

    public bind(port: IFarklePresentationPort): void {
        this.unbind();
        this._port = port;
        this._view.intents.on(this.handleIntent, this);
        this._rollRequest.bind(port.inputRequests);
        this._selectDicesRequest.bind(port.inputRequests);
        this._farkleDecisionRequest.bind(port.inputRequests);
    }

    public unbind(): void {
        this._view.intents.off(this.handleIntent, this);
        this._rollRequest.unbind();
        this._selectDicesRequest.unbind();
        this._farkleDecisionRequest.unbind();
        this._port = null;
    }

    private handleIntent(intent: FarkleIntent): void {
        switch (intent) {
            case FarkleIntents.Roll:
                this._rollRequest.respond(new RollAction());
                return;

            case FarkleIntents.FarkleReroll:
                this._farkleDecisionRequest.respond(new FarklePopupRerollAction());
                return;

            case FarkleIntents.FarkleContinue:
                this._farkleDecisionRequest.respond(new FarklePopupContinueAction());
                return;

            case FarkleIntents.ScoreAndRoll:
                void this.handleScoreIntent(new ScoreAndRollAction());
                return;

            case FarkleIntents.ScoreAndPass:
                void this.handleScoreIntent(new ScoreAndPassAction());
                return;
        }
    }

    private async handleScoreIntent(action: ScoreAndRollAction | ScoreAndPassAction): Promise<void> {
        if (!this._selectDicesRequest.isActive) {
            return;
        }

        await this._effectsView.playScoreFly(this._presenter.currentModel.selectedScoreValue);
        this._selectDicesRequest.respond(action);
    }
}
