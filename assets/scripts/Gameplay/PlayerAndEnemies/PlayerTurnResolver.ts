import { PlayerCombatant } from "./PlayerCombatant";
import { EnemyCombatant } from "./EnemyCombatant";

export class PlayerTurnResolver {

    resolvePlayerBank(
        player: PlayerCombatant,
        enemy: EnemyCombatant,
        score: number
    ) {
        const damage = score * player.attackModifier;
        enemy.takeDamage(damage);
        player.resetTurnScore();
        return damage;
    }

    resolveFarkle(
        player: PlayerCombatant,
        enemy: EnemyCombatant,
        delayMs: number = 1000 
    ): Promise<number> {
        player.resetTurnScore();

        return new Promise((resolve) => {
            setTimeout(() => {
                const damage = this.resolveEnemyTurn(player, enemy);
                resolve(damage);
            }, delayMs);
        });
    }

    resolveEnemyTurn(
        player: PlayerCombatant,
        enemy: EnemyCombatant
    ) {
        const damage = enemy.autoDamage;
        player.takeDamage(damage);
        return damage;
    }
}