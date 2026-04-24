import { BaseCombatant } from "./BaseCombatant";
import { ScoreResult } from "../States/Farkle/Rules/FarkleScoreCalculator";

export class DamageResolver {
    static dealDamage(
        attacker: BaseCombatant,
        target: BaseCombatant,
        score: ScoreResult
    ) {
        const damage = score.score * attacker.attackModifier;
        target.takeDamage(damage);
        return damage;
    }

}
