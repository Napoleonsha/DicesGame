import { randomRangeInt } from "cc";
import {
    DiceFactoryRequest,
    IDiceRuntimeFactory,
    IDiceRoller,
    IDiceStorage,
    DiceToRoll,
    RolledDice,
    DiceSceneRuntime,
} from "Game/Dices";
import { AbstractTrigger } from "Game/StateMachine/Base";
import type { BattleDeckDie } from "../../../GameplayData";
import { FarkleData } from "../FarkleData";
import { RollDicesStartedEvent } from "../FarkleDomainEvents";
import { FarkleStateBase } from "./FarkleStateBase";
import { ToFarkle, ToFinalize, ToSelect } from "../FarkleTriggers";
import { GameplayContextKeys } from "../../../GameplayContextKeys";
import { DiceEffectProcessor } from "Game/Dices/Effects/DiceEffectProcessor";
import { RuntimeDice } from "Game/Dices/Data/RuntimeDice";
import { DiceVisuals } from "Game/Dices/Runtime/DiceVisuals";

export class RollDicesState extends FarkleStateBase {
    private _diceRoller: IDiceRoller = null;
    private _diceFactory: IDiceRuntimeFactory = null;
    private _diceRuntime: DiceSceneRuntime = null;
    private _diceStorage: IDiceStorage = null;
    private _effectsProcessor: DiceEffectProcessor = null;

    protected async OnEnter(abortSignal?: AbortSignal): Promise<void> {
        this._diceRoller = this.data.context.resolve(GameplayContextKeys.diceRoller);
        this._diceFactory = this.data.context.resolve(GameplayContextKeys.diceFactory);
        this._diceRuntime = this.data.context.resolve(GameplayContextKeys.diceRuntime);
        this._diceStorage = this.data.context.resolve(GameplayContextKeys.diceStorage);
        this._effectsProcessor = this.data.context.resolve(GameplayContextKeys.effectProcessor);
        this.destroyHangingRolledDices(this._diceRuntime);
        this.refillDicePoolIfNeeded();
        await this.Emit(RollDicesStartedEvent, abortSignal);
    }

    public async Evaluate(abortSignal?: AbortSignal): Promise<AbstractTrigger<FarkleData>> {
        const deckDicesToRoll = this.data.remainingDeckDices.slice();
        const diceRequests = this.createDiceRequests(deckDicesToRoll); // Which sides should drop
        const runtimeDices = this._diceFactory.createDices(diceRequests);
        this.resetRollVisuals(runtimeDices);

        try {
            this.data.rolled = this.getRolledDices(runtimeDices);
            // TODO Now its just visuals and should be reworked completely to work via domain events
            await this._diceRoller.rollDices(this.data.rolled.map((rd) => new DiceToRoll(rd.dice.runtimeId, rd.side)));
            this.applyRolledDicesVisuals(this.data.rolled);
        } catch (error) {
            this.destroyRuntimeDices(runtimeDices);
            this.data.rolled = [];
            throw error;
        }

        let result = this.data.calculator.calculateScore(this.data.rolled);
        result = await this._effectsProcessor.processAfterRoll(result, this.data.rolled, this.data);

        if (this.hasCombatantDeath()) {
            return ToFinalize;
        }

        if (result.usedIndexes.length == 0) {
            return ToFarkle;
        }

        return ToSelect;
    }

    protected Finalize(abortSignal?: AbortSignal): void | Promise<void> {
        this._diceRoller = null;
        this._diceFactory = null;
        this._diceRuntime = null;
        this._diceStorage = null;
    }

    private refillDicePoolIfNeeded() {
        if (this.data.remainingDeckDices.length === 0) {
            this.data.refillRemainingDeckFromBattleDeck();
            this._diceStorage.clearStorage();
        }
    }

    private createDiceRequests(deckDices: ReadonlyArray<BattleDeckDie>): DiceFactoryRequest[] {
        return deckDices.map((deckDie) => ({ diceId: deckDie.diceId }));
    }

    private destroyRuntimeDices(runtimeDices: ReadonlyArray<RuntimeDice>): void {
        if (runtimeDices.length === 0) {
            return;
        }

        this._diceRuntime.destroyDices(runtimeDices.map((runtimeDice) => runtimeDice.runtimeId));
    }

    private getRolledDices(runtimeDices: RuntimeDice[]): RolledDice[] {
        let rolledDices: RolledDice[] = [];

        for (const runtimeDice of runtimeDices) {
            const wantedSide = randomRangeInt(1, 6 + 1);
            const rolledDice = new RolledDice(runtimeDice, wantedSide);
            rolledDices.push(rolledDice);
        }

        rolledDices = this._effectsProcessor.processPrepareRoll(rolledDices, this.data);

        return rolledDices;
    }

    private resetRollVisuals(runtimeDices: ReadonlyArray<RuntimeDice>): void {
        for (const runtimeDice of runtimeDices) {
            this.getDiceVisuals(runtimeDice.runtimeId)?.resetRollVisuals();
        }
    }

    private applyRolledDicesVisuals(rolledDices: ReadonlyArray<RolledDice>): void {
        for (const rolledDice of rolledDices) {
            if (!rolledDice.dice.hasSuffix || rolledDice.dice.suffix.meta.texture === null)
                continue;
            this.getDiceVisuals(rolledDice.dice.runtimeId)?.applyRolledSideVisuals(rolledDice.side);
        }
    }

    private getDiceVisuals(runtimeId: string): DiceVisuals | null {
        return this._diceRuntime.tryGetNode(runtimeId)?.getComponent(DiceVisuals) ?? null;
    }
}
