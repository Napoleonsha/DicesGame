export interface IBattleAnimationsController {
    playEnemyAttack(abortSignal?: AbortSignal): Promise<void>;
    playEnemyDamage(abortSignal?: AbortSignal): Promise<void>;
}
