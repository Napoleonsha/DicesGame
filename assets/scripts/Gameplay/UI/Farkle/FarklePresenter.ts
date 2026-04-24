import type { IBindableToPort } from "../../../Domain/IBindableToPort";
import {
    BeginBattleEvent,
    DiceSelectionUpdatedEvent,
    DicesSelectionStartedEvent,
    FarkleEvent,
    type FarkleDomainEvent,
    RollDicesStartedEvent,
    ScoreAndPassEvent,
    ScoreAndRollEvent,
    ScoreUpdatedEvent,
} from "../../States/Farkle/FarkleDomainEvents";
import type {
    FarkleScorePreviewSnapshot,
    FarkleSelectionSnapshot,
} from "../../States/Farkle/FarkleComboModels";
import type { IFarklePresentationPort } from "./IFarklePresentationPort";
import type { IFarkleView } from "./IFarkleView";
import { FarkleViewModel } from "./FarkleViewModel";

const DEFAULT_SCORE_TEXT = "Select dices for combo";
const INVALID_SCORE_TEXT = "No valid combo";

enum EFarkleUiPhase {
    Hidden,
    AwaitingRoll,
    RollingDices,
    SelectingDices,
    Farkle,
}

type FarkleSelectionState = {
    count: number;
    score: number;
    invalid: boolean;
};

type FarkleScorePreviewState = {
    selectedDicesCount: number;
    score: number;
    multiplier: number;
};

type FarklePresenterState = {
    phase: EFarkleUiPhase;
    totalScore: number;
    selection: FarkleSelectionState;
    scorePreview: FarkleScorePreviewState | null;
};

const EMPTY_SELECTION: FarkleSelectionState = {
    count: 0,
    score: 0,
    invalid: false,
};

const INITIAL_STATE: FarklePresenterState = {
    phase: EFarkleUiPhase.Hidden,
    totalScore: 0,
    selection: EMPTY_SELECTION,
    scorePreview: null,
};

export class FarklePresenter implements IBindableToPort<IFarklePresentationPort> {
    private readonly _view: IFarkleView;
    private _port: IFarklePresentationPort | null = null;
    private _state: FarklePresenterState = INITIAL_STATE;
    private _currentModel: FarkleViewModel = FarkleViewModel.Initial;

    public constructor(view: IFarkleView) {
        this._view = view;
    }

    public get currentModel(): FarkleViewModel {
        return this._currentModel;
    }

    public bind(port: IFarklePresentationPort): void {
        this.unbind();
        this._port = port;
        this._port.domainEvents.dispatched.on(this.handleDomainEvent, this);

        this._state = INITIAL_STATE;
        this._currentModel = FarkleViewModel.Initial;
        this._view.render(this._currentModel);
    }

    public unbind(): void {
        this._port?.domainEvents.dispatched.off(this.handleDomainEvent, this);
        this._state = INITIAL_STATE;
        this._currentModel = FarkleViewModel.Initial;
        this._view.render(this._currentModel);
        this._port = null;
    }

    private handleDomainEvent(event: FarkleDomainEvent): void {
        this._state = this.reduceState(this._state, event);
        this._currentModel = this.createViewModel(this._state);
        this._view.render(this._currentModel);
    }

    private reduceState(current: FarklePresenterState, event: FarkleDomainEvent): FarklePresenterState {
        return {
            phase: this.resolvePhase(current.phase, event),
            totalScore: event.data.totalScore,
            selection: this.resolveSelection(current.selection, event),
            scorePreview: this.resolveScorePreview(current.scorePreview, event),
        };
    }

    private createViewModel(state: FarklePresenterState): FarkleViewModel {
        const mainUiVisible = this.isPhaseVisibleInMainUi(state.phase);
        const selectingDices = state.phase === EFarkleUiPhase.SelectingDices;

        return new FarkleViewModel(
            this.getCurrentScoreText(state),
            `Total: ${state.totalScore}`,
            mainUiVisible,
            mainUiVisible && state.phase !== EFarkleUiPhase.AwaitingRoll,
            mainUiVisible && state.phase === EFarkleUiPhase.AwaitingRoll,
            mainUiVisible && this.hasScoreActions(state.phase),
            selectingDices && this.canScoreSelection(state.selection),
            state.phase === EFarkleUiPhase.Farkle,
            state.selection.score,
        );
    }

    private resolvePhase(currentPhase: EFarkleUiPhase, event: FarkleDomainEvent): EFarkleUiPhase {
        if (this.startsBattle(event)) {
            return EFarkleUiPhase.AwaitingRoll;
        }

        if (this.startsRoll(event)) {
            return EFarkleUiPhase.RollingDices;
        }

        if (this.startsSelection(event)) {
            return EFarkleUiPhase.SelectingDices;
        }

        if (this.showsFarkle(event)) {
            return EFarkleUiPhase.Farkle;
        }

        return currentPhase;
    }

    private resolveSelection(currentSelection: FarkleSelectionState, event: FarkleDomainEvent): FarkleSelectionState {
        if (this.resetsSelection(event)) {
            return EMPTY_SELECTION;
        }

        if (event instanceof DiceSelectionUpdatedEvent) {
            return this.createSelectionState(event.selection);
        }

        return currentSelection;
    }

    private resolveScorePreview(
        currentPreview: FarkleScorePreviewState | null,
        event: FarkleDomainEvent,
    ): FarkleScorePreviewState | null {
        if (this.resetsScorePreview(event)) {
            return null;
        }

        if (event instanceof ScoreUpdatedEvent) {
            return this.createScorePreviewState(event.preview);
        }

        return currentPreview;
    }

    private createSelectionState(selection: FarkleSelectionSnapshot): FarkleSelectionState {
        return {
            count: selection.count,
            score: selection.score,
            invalid: selection.invalid,
        };
    }

    private createScorePreviewState(preview: FarkleScorePreviewSnapshot): FarkleScorePreviewState {
        return {
            selectedDicesCount: preview.selectedDicesCount,
            score: preview.score,
            multiplier: preview.multiplier,
        };
    }

    private getCurrentScoreText(state: FarklePresenterState): string {
        if (state.phase === EFarkleUiPhase.Farkle || state.selection.invalid) {
            return INVALID_SCORE_TEXT;
        }

        if (state.scorePreview && state.scorePreview.selectedDicesCount > 0) {
            return this.getScorePreviewText(state.scorePreview);
        }

        if (state.selection.count === 0) {
            return DEFAULT_SCORE_TEXT;
        }

        return `Current: ${state.selection.score}`;
    }

    private getScorePreviewText(preview: FarkleScorePreviewState): string {
        const comboColor =
            preview.multiplier >= 3 ? "#FF4500" : preview.multiplier >= 2 ? "#32CD32" : "#FFD700";
        const totalScore = preview.score * preview.multiplier;
        return `<color=#FFD700><b>${preview.score}</b></color> × <color=${comboColor}><b>${preview.multiplier}x</b></color> = <color=#FF4444><b>${totalScore}</b></color>`;
    }

    private isPhaseVisibleInMainUi(phase: EFarkleUiPhase): boolean {
        return phase !== EFarkleUiPhase.Hidden && phase !== EFarkleUiPhase.Farkle;
    }

    private hasScoreActions(phase: EFarkleUiPhase): boolean {
        return phase === EFarkleUiPhase.RollingDices || phase === EFarkleUiPhase.SelectingDices;
    }

    private canScoreSelection(selection: FarkleSelectionState): boolean {
        return selection.count > 0 && !selection.invalid;
    }

    private startsBattle(event: FarkleDomainEvent): event is BeginBattleEvent {
        return event instanceof BeginBattleEvent;
    }

    private startsRoll(
        event: FarkleDomainEvent,
    ): event is RollDicesStartedEvent | ScoreAndRollEvent | ScoreAndPassEvent {
        return (
            event instanceof RollDicesStartedEvent ||
            event instanceof ScoreAndRollEvent ||
            event instanceof ScoreAndPassEvent
        );
    }

    private startsSelection(event: FarkleDomainEvent): event is DicesSelectionStartedEvent | DiceSelectionUpdatedEvent {
        return event instanceof DicesSelectionStartedEvent || event instanceof DiceSelectionUpdatedEvent;
    }

    private showsFarkle(event: FarkleDomainEvent): event is FarkleEvent {
        return event instanceof FarkleEvent;
    }

    private resetsSelection(event: FarkleDomainEvent): boolean {
        return this.startsBattle(event) || this.startsRoll(event);
    }

    private resetsScorePreview(event: FarkleDomainEvent): boolean {
        return this.startsBattle(event) || this.startsRoll(event) || this.isSelectionStart(event);
    }

    private isSelectionStart(event: FarkleDomainEvent): event is DicesSelectionStartedEvent {
        return event instanceof DicesSelectionStartedEvent;
    }
}
