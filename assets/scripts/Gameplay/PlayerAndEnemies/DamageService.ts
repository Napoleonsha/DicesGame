import { ICombatant } from "Game/Gameplay/PlayerAndEnemies/ICombatant";

export type DamageServicePayload = {
    target: ICombatant;
    damage: number;
    source: ICombatant | null;
};

type DamageListener = (payload: DamageServicePayload) => void | Promise<void>;

export class DamageService {
    private readonly listeners: Array<{ listener: DamageListener; thisArg?: unknown }> = [];

    public subscribe(listener: DamageListener, thisArg?: unknown): () => void {
        if (!this.has(listener, thisArg)) {
            this.listeners.push({ listener, thisArg });
        }

        return () => this.unsubscribe(listener, thisArg);
    }

    public unsubscribe(listener: DamageListener, thisArg?: unknown): void {
        const index = this.listeners.findIndex((entry) => {
            return entry.listener === listener && entry.thisArg === thisArg;
        });

        if (index >= 0) {
            this.listeners.splice(index, 1);
        }
    }

    public async damage(target: ICombatant, damage: number, source: ICombatant | null = null): Promise<void> {
        if (!target || !Number.isFinite(damage) || damage <= 0) {
            return;
        }

        target.takeDamage(damage);

        const payload: DamageServicePayload = {
            target,
            damage,
            source,
        };

        const listeners = this.listeners.slice();
        for (let i = 0; i < listeners.length; i += 1) {
            const entry = listeners[i];
            await entry.listener.call(entry.thisArg, payload);
        }
    }

    private has(listener: DamageListener, thisArg?: unknown): boolean {
        return this.listeners.some((entry) => {
            return entry.listener === listener && entry.thisArg === thisArg;
        });
    }
}
