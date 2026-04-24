import { BaseCombatant } from "./BaseCombatant";
import { CombatantConfig } from "./CombatantConfig";

export class PlayerCombatant extends BaseCombatant {

    public turnScore = 0;

    constructor(config: CombatantConfig) {
        super(config);
    }

    addScore(score: number) {
        this.turnScore += score;
    }

    resetTurnScore() {
        this.turnScore = 0;
    }

}