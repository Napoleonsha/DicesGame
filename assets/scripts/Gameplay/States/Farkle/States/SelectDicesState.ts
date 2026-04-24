import type { Combo } from "Game/Dices/Data/Combo";
import { DiceEffectProcessor } from "Game/Dices/Effects/DiceEffectProcessor";
import type { DiceRuntimeId, IDiceRuntime, IDiceStorage, RolledDice } from "../../../../Dices";
import type { DomainInputProcessResolver } from "../../../../Domain";
import { AbstractTrigger } from "../../../../StateMachine/Base";
import { GameplayContextKeys } from "../../../GameplayContextKeys";
import type { BattleDeckDie } from "../../../GameplayData";
import { FarkleSelectedCombination } from "../FarkleComboModels";
import { FarkleData } from "../FarkleData";
import {
    DiceSelectionUpdatedEvent,
    DicesSelectionFinishedEvent,
    DicesSelectionStartedEvent,
    ScoreUpdatedEvent,
} from "../FarkleDomainEvents";
import { ScoreAndPassAction, ScoreAndRollAction, UpdateDiceSelectionAction } from "../FarkleInputActions";
import type { SelectDicesInputAction } from "../FarkleInputRequests";
import { SelectDicesRequest } from "../FarkleInputRequests";
import { FarkleTrigger, ToScoreAndPass, ToScoreAndRoll } from "../FarkleTriggers";
import { FarkleStateBase } from "./FarkleStateBase";
import { FarkleSelectionScoreService } from "./FarkleSelectionScoreService";

export class SelectDicesState extends FarkleStateBase {
    private _diceRuntime: IDiceRuntime = null;
    private _diceStorage: IDiceStorage = null;
    private _effects: DiceEffectProcessor = null;
    private _scoreService: FarkleSelectionScoreService = null;

    private _currentSelection: FarkleSelectedCombination = null;

    protected async OnEnter(): Promise<void> {
        this.resolveDependencies();
        await this.Emit(DicesSelectionStartedEvent, this.abortSignal);
    }

    public async Evaluate(abortSignal?: AbortSignal): Promise<AbstractTrigger<FarkleData>> {
        return this.ProcessInput(
            SelectDicesRequest,
            (action, resolve) => this.handleAction(action, resolve),
            abortSignal
        );
    }

    protected async Finalize(): Promise<void> {
        this._currentSelection = null;
        await this.Emit(DicesSelectionFinishedEvent, this.abortSignal);
        this.clearDependencies();
    }

    private handleAction(action: SelectDicesInputAction, resolve: DomainInputProcessResolver<FarkleTrigger>) {
        if (action instanceof UpdateDiceSelectionAction) {
            this.handleSelectionUpdate(action.selectedDiceIds);
            return;
        }

        if (!this._currentSelection?.isValid()) return;

        if (action instanceof ScoreAndRollAction) {
            this.commitSelection();
            resolve(ToScoreAndRoll);
        }

        if (action instanceof ScoreAndPassAction) {
            this.commitSelection();
            resolve(ToScoreAndPass);
        }
    }

    private async handleSelectionUpdate(ids: ReadonlyArray<DiceRuntimeId>) {
        const dices = this.getSelectedRolledDices(ids);
        const deck = this.getSelectedDeckDices(dices);

        const { result, combo } = this._scoreService.calculate(dices, this.data);

        this._currentSelection = new FarkleSelectedCombination(
            dices,
            deck,
            result,
            combo.score,
            combo.multiplier
        );

        await this.emitUpdates();
    }

    private commitSelection() {
        const selection = this._currentSelection;
        if (!selection) return;

        const finalCombo = this._effects.processBeforeStore(
            { score: selection.baseScore, multiplier: selection.multiplier },
            selection.selectedRolledDices,
            this.data
        );

        selection.applyFinalCombo(finalCombo);

        this.removeUnusedDices(selection);
        this.saveSelection(selection);

        this._currentSelection = null;
    }

    private removeUnusedDices(selection: FarkleSelectedCombination) {
        const selected = new Set(selection.selectedRolledDices);
        const toDestroy = this.data.rolled.filter(d => !selected.has(d));

        this.data.rolled = [];
        this._diceRuntime.destroyDices(toDestroy.map(d => d.dice.runtimeId));

        const slots = new Set(selection.selectedDeckDices.map(d => d.slotId));
        this.data.remainingDeckDices = this.data.remainingDeckDices.filter(d => !slots.has(d.slotId));
    }

    private saveSelection(selection: FarkleSelectedCombination) {
        this.data.addCollectedCombination(selection.toTurnCombination());

        for (const dice of selection.selectedRolledDices) {
            this._diceStorage.storeDice(dice.dice.runtimeId, selection.count);
        }
    }

    private async emitUpdates() {
        await this.Emit(
            new ScoreUpdatedEvent(this.data, this.constructor.name, this._currentSelection.scorePreviewSnapshot),
            this.abortSignal
        );

        await this.Emit(
            new DiceSelectionUpdatedEvent(this.data, this.constructor.name, this._currentSelection.selectionSnapshot),
            this.abortSignal
        );
    }

    private getSelectedRolledDices(ids: ReadonlyArray<DiceRuntimeId>): RolledDice[] {
        const set = new Set(ids);
        return this.data.rolled.filter(d => set.has(d.dice.runtimeId));
    }

    private getSelectedDeckDices(dices: ReadonlyArray<RolledDice>): BattleDeckDie[] {
        const ids = dices.map(d => d.dice.item.id);
        return this.data.remainingDeckDices.filter(d =>
            ids.findIndex(id => id.value === d.diceId) !== -1
        );
    }

    private resolveDependencies() {
        this._diceRuntime = this.data.context.resolve(GameplayContextKeys.diceRuntime);
        this._diceStorage = this.data.context.resolve(GameplayContextKeys.diceStorage);
        this._effects = this.data.context.resolve(GameplayContextKeys.effectProcessor);

        this._scoreService = new FarkleSelectionScoreService(this._effects);
    }

    private clearDependencies() {
        this._diceRuntime = null;
        this._diceStorage = null;
        this._effects = null;
        this._scoreService = null;
    }
}