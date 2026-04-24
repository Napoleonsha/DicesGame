import { BaseCombatant } from "./BaseCombatant";
import { CombatantConfig } from "./CombatantConfig";

export class EnemyCombatant extends BaseCombatant {

    public autoDamage: number;

    constructor(config: CombatantConfig) {
        super(config);
        this.autoDamage = config.autoDamage;
    }

    autoAttack(target: BaseCombatant) {
        target.takeDamage(this.autoDamage);
    }

}