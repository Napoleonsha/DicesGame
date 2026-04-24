import { AbstractStateMachineData } from "../../../StateMachine/Base";
import type { RolledDice } from "../../../Dices";
import { type BattleDeckDie, GameplayData } from "../../GameplayData";
import { FarkleScoreCalculator } from "./Rules/FarkleScoreCalculator";
import { ICombatant } from "../../PlayerAndEnemies/ICombatant";
import type { HierarchicalContext } from "../../../Global/HierarchicalContext";
import { FarkleLoopResult } from "./FarkleLoopResult";
import { FarkleTurnCombination } from "./FarkleComboModels";

export class FarkleData extends AbstractStateMachineData {
    public readonly gameplay: GameplayData = null;
    public readonly context: HierarchicalContext = null;

    public combatant: ICombatant = null;

    public remainingDeckDices: BattleDeckDie[] = [];
    public rolled: RolledDice[] = [];
    public readonly collectedCombinations: FarkleTurnCombination[] = [];
    /** Total points scored for the combination */
    public currentScore: number = 0;
    /** Total score for all collected combinations */
    public totalScore: number = 0;
    /** Farkle result */
    public result: FarkleLoopResult = { totalScore: 0, endWithFarkle: false };
    public readonly calculator = new FarkleScoreCalculator();

    public addCollectedCombination(combination: FarkleTurnCombination): void {
        this.collectedCombinations.push(combination);
    }

    public getLastCollectedCombination(): FarkleTurnCombination | null {
        if (this.collectedCombinations.length === 0) {
            return null;
        }

        return this.collectedCombinations[this.collectedCombinations.length - 1];
    }

    public clearCollectedCombinations(): void {
        this.collectedCombinations.length = 0;
    }

    public bankScore(): number {
        this.totalScore += this.currentScore;
        this.currentScore = 0;

        return this.totalScore;
    }

    public handleFarkle() {
        this.currentScore = 0;
        this.totalScore = 0;
        this.clearCollectedCombinations();
    }

    public refillRemainingDeckFromBattleDeck(): void {
        this.remainingDeckDices = this.gameplay.battleDeck.slice();
    }
}
