import { hasMethod } from "../../Utils/TypeGuards";
import { RolledDice } from "../Data/RolledDice";

import { IAfterRollEffect } from "./Phases/IAfterRollEffect";
import { IBeforeStoreEffect } from "./Phases/IBeforeStoreEffect";
import { IFarkleEffect } from "./Phases/IFarkleEffect";
import { INeighbourEffect } from "./Phases/INeighbourEffect";
import { IPrepareRollEffect } from "./Phases/IPrepareRollEffect";
import { ISelectEffect } from "./Phases/ISelectEffect";

import { FarkleData } from "Game/Gameplay/States";
import { HierarchicalContext } from "Game/Global/HierarchicalContext";
import { PlayerProfile } from "Game/Player/PlayerProfile";
import { DiceProvider } from "../Runtime/DiceProvider";

import { CustomEvent, IReadonlyEvent } from "Game/CustomEvent";
import { ScoreResult } from "Game/Gameplay/States/Farkle/Rules/FarkleScoreCalculator";
import { ComboLogEventData, EffectLogData } from "Game/Gameplay/UI/Farkle/ModifiersLogPresenter";
import { Combo } from "../Data/Combo";

export class DiceEffectProcessor {
    private _playerProfile: PlayerProfile = null;
    private _diceProvider: DiceProvider = null;

    private readonly modifiersAppliedEvent = new CustomEvent<[ComboLogEventData]>();
    public get onModifiersApplied(): IReadonlyEvent<[ComboLogEventData]> {
        return this.modifiersAppliedEvent.asReadonly();
    }

    constructor(context: HierarchicalContext) {
        this._playerProfile = context.resolve(PlayerProfile);
        this._diceProvider = context.resolve(DiceProvider);
    }

    public processPrepareRoll(
        rolledDices: RolledDice[],
        data: FarkleData
    ): RolledDice[] {

        const updated: RolledDice[] = [];

        for (const rolledDice of rolledDices) {
            let current = rolledDice;

            for (const effect of rolledDice.dice.getAllEffects()) {
                if (hasMethod<IPrepareRollEffect>(effect, "prepareRoll")) {
                    current = effect.prepareRoll(current);
                }
            }

            updated.push(current);
        }

        return updated;
    }

    public async processAfterRoll(
        result: ScoreResult,
        rolledDices: RolledDice[],
        data: FarkleData
    ): Promise<ScoreResult> {

        for (let i = 0; i < rolledDices.length; i++) {
            const dice = rolledDices[i];

            for (const effect of dice.dice.getAllEffects()) {
                if (hasMethod<INeighbourEffect>(effect, "onNeighbours")) {
                    effect.onNeighbours(rolledDices, i, data);
                }
            }
        }

        const updatedResult: ScoreResult = {
            score: result.score,
            usedIndexes: [...result.usedIndexes],
            combinations: result.combinations.map(c => ({
                id: c.id,
                usedIndexes: [...c.usedIndexes],
                score: c.score
            })),
            mainCombinationId: result.mainCombinationId
        };

        for (let i = 0; i < rolledDices.length; i++) {
            const dice = rolledDices[i];

            for (const effect of dice.dice.getAllEffects()) {
                if (hasMethod<IAfterRollEffect>(effect, "afterRoll")) {
                    await effect.afterRoll(updatedResult, dice, i, data);

                    if (this.hasBattleDeath(data)) {
                        return updatedResult;
                    }
                }
            }
        }

        return updatedResult;
    }

    public processOnSelect(
        combo: Combo,
        result: ScoreResult,
        rolledDices: RolledDice[],
        data: FarkleData
    ): Combo {

        const updated: Combo = {
            score: combo.score,
            multiplier: combo.multiplier,
            flags: combo.flags
        };

        const baseComboScore = combo.score;
        const baseComboMultiplier = combo.multiplier;
        const appliedModifiers: EffectLogData[] = [];

        for (let i = 0; i < rolledDices.length; i++) {
            const rolledDice = rolledDices[i];
            const prevScore = updated.score;
            const prevMult = updated.multiplier;

            for (const effect of rolledDice.dice.getAllEffects()) {
                if (hasMethod<ISelectEffect>(effect, "onSelect")) {
                    effect.onSelect(updated, result, rolledDice, i, data);
                }
            }

            const scoreDiff = updated.score - prevScore;
            const multDiff = Number((updated.multiplier - prevMult).toFixed(2));

            if (scoreDiff !== 0 || multDiff !== 0) {
                appliedModifiers.push({
                    diceId: rolledDice.dice.runtimeId,
                    diceName: rolledDice.dice.getName(),
                    scoreDiff,
                    multDiff
                });
            }
        }

        this.modifiersAppliedEvent.emit({
            comboScore: baseComboScore,
            comboMultiplier: baseComboMultiplier,
            modifiers: appliedModifiers
        });

        return updated;
    }

    public processBeforeStore(
        combo: Combo,
        rolledDices: ReadonlyArray<RolledDice>,
        data: FarkleData
    ): Combo {

        const updated: Combo = {
            score: combo.score,
            multiplier: combo.multiplier,
            flags: combo.flags
        };

        for (let i = 0; i < rolledDices.length; i++) {
            const dice = rolledDices[i];

            for (const effect of dice.dice.getAllEffects()) {
                if (hasMethod<IBeforeStoreEffect>(effect, "beforeStore")) {
                    effect.beforeStore(updated, rolledDices, data);
                }
            }
        }

        return updated;
    }

    public processOnFarkle(
        score: number,
        rolledDices: RolledDice[],
        data: FarkleData
    ): number {

        let updated = score;

        for (let i = 0; i < rolledDices.length; i++) {
            const rolledDice = rolledDices[i];

            for (const effect of rolledDice.dice.getAllEffects()) {
                if (hasMethod<IFarkleEffect>(effect, "onFarkle")) {
                    updated = effect.onFarkle(updated);
                }
            }
        }

        return updated;
    }

    private hasBattleDeath(data: FarkleData): boolean {
        const playerAlive = data.gameplay.player?.isAlive() ?? true;
        const enemyAlive = data.gameplay.enemy?.isAlive() ?? true;
        return !playerAlive || !enemyAlive;
    }
}