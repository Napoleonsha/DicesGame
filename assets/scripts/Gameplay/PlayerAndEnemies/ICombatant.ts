export interface ICombatant {

    readonly name: string;

    maxHealth: number;
    currentHealth: number;

    attackModifier: number;

    takeDamage(amount: number): void;

    heal(amount: number): void;

    isAlive(): boolean;

    addDebuff(type: string, value: number, turns: number): void;

}