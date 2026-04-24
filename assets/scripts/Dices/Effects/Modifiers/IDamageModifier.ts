import { BaseCombatant } from "../../../Gameplay/PlayerAndEnemies/BaseCombatant";

export interface IDamageModifier {

    applyDamageEffect(
        owner: BaseCombatant,
        target: BaseCombatant,
        value: number
    ): void;

}