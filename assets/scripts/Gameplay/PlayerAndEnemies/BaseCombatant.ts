import { CombatantConfig } from "./CombatantConfig";
import { DamageService } from "./DamageService";
import { ICombatant } from "./ICombatant";

type Debuff = {
    type: string;
    value: number;
    turns: number;
};
export class BaseCombatant implements ICombatant {

    public readonly name: string;
    public maxHealth: number;
    public currentHealth: number;
    public attackModifier: number;

    private debuffs: Debuff[] = [];

    constructor(config: CombatantConfig) {

        this.name = config.name;
        this.maxHealth = config.maxHealth;
        this.currentHealth = config.maxHealth;
        this.attackModifier = config.attackModifier;

    }

    takeDamage(amount: number) {
        this.currentHealth -= amount;
        if (this.currentHealth < 0)
            this.currentHealth = 0;
    }

    heal(amount: number) {
        this.currentHealth += amount;
        if (this.currentHealth > this.maxHealth)
            this.currentHealth = this.maxHealth;
    }

    isAlive(): boolean {
        return this.currentHealth > 0;
    }

    addDebuff(type: string, value: number, turns: number) {
        this.debuffs.push({ type, value, turns });
    }

    public async processDebuffs(damageService: DamageService): Promise<void> {
        for (const debuff of this.debuffs) {
            if (debuff.type === "poison") {
                await damageService.damage(this, debuff.value);
            }

            debuff.turns--;

            if (!this.isAlive()) {
                break;
            }
        }

        this.debuffs = this.debuffs.filter(d => d.turns > 0);
    }
}
