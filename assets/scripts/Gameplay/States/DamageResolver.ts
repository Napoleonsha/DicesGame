import { BaseCombatant } from "../PlayerAndEnemies/BaseCombatant";
import { PlayerCombatant } from "../PlayerAndEnemies/PlayerCombatant";
import { EnemyCombatant } from "../PlayerAndEnemies/EnemyCombatant";
import { DamageConfig } from "./DamageConfig";

export class DamageResolver {
    private static defaultConfig: DamageConfig = new DamageConfig();
    private static config: DamageConfig | null = null;
    static initialize(config: DamageConfig) {
        this.config = config;
    }
    static calculateDamage(attacker: BaseCombatant, score: number, farkle: boolean = false): number {
        const cfg = this.config ?? this.defaultConfig;

        if (!attacker) return 0;
        if (!Number.isFinite(score)) score = 0;

        score = Math.max(0, score);

        let damage = 0;
        if (attacker instanceof PlayerCombatant) {
            const ratio = Math.max(1, cfg.scoreToDamageRatio);
            const baseDamage = score / ratio;
            damage = baseDamage * attacker.attackModifier;

            damage = Math.floor(damage);

            damage = Math.max(cfg.minPlayerDamage, damage);
            if (cfg.maxPlayerDamage > 0) {
                damage = Math.min(cfg.maxPlayerDamage, damage);
            }
        } else if (attacker instanceof EnemyCombatant) {
            damage = Math.max(0, attacker.autoDamage);
            damage = farkle ? damage * 2 : damage;
        }

        if (!Number.isFinite(damage)) damage = 0;
        return Math.max(0, damage);
    }
}
