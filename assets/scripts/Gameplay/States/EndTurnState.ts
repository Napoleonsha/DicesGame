import { AbstractTrigger } from "../../StateMachine/Base";
import { GameplayData } from "../GameplayData";
import { ToExit, ToBeginTurn } from "../GameplayTriggers";
import { BattleFinishedEvent, CombatantAttackedEvent } from "../BattleDomainEvents";
import { BattleStateBase } from "./BattleStateBase";
import { BaseCombatant } from "../PlayerAndEnemies/BaseCombatant";
import { DamageResolver } from "./DamageResolver";
import { PlayerCombatant } from "../PlayerAndEnemies/PlayerCombatant";
import { Logger } from "Game/Dev/Logger";
import { GameplayContextKeys } from "Game/Gameplay/GameplayContextKeys";
import { DamageService } from "Game/Gameplay/PlayerAndEnemies/DamageService";

export class EndTurnState extends BattleStateBase {
    public async Evaluate(): Promise<AbstractTrigger<GameplayData>> {
        const attacker = this.data.combatant as BaseCombatant;
        const target = this.data.opponent as BaseCombatant;
        const damageService: DamageService = this.data.context.resolve(GameplayContextKeys.damageService);

        const finishTrigger = await this.tryFinishBattle(attacker, target);
        if (finishTrigger) {
            return finishTrigger;
        }

        const attackerDebuffTrigger = await this.processCombatantDebuffs(attacker, attacker, target, damageService);
        if (attackerDebuffTrigger) {
            return attackerDebuffTrigger;
        }

        const targetDebuffTrigger = await this.processCombatantDebuffs(target, attacker, target, damageService);
        if (targetDebuffTrigger) {
            return targetDebuffTrigger;
        }

        const score: number = this.data.result.totalScore ?? 0;
        const farkle: boolean = this.data.result.endWithFarkle;

        if (!(attacker instanceof PlayerCombatant) || score !== 0) {
            const damage = DamageResolver.calculateDamage(attacker, score, farkle);

            await Promise.all([
                this.Emit(
                    CombatantAttackedEvent.create(this.data, this.constructor.name, {
                        attacker,
                        target,
                    }),
                    this.abortSignal,
                ),
                damageService.damage(target, damage, attacker),
            ]);

            Logger.log(`${attacker.name} deals ${damage} damage to ${target.name}`);

            const attackTrigger = await this.tryFinishBattle(attacker, target);
            if (attackTrigger) {
                return attackTrigger;
            }
        }

        this.data.combatant = target;
        this.data.opponent = attacker;

        return ToBeginTurn;
    }

    private async processCombatantDebuffs(
        combatant: BaseCombatant,
        attacker: BaseCombatant,
        target: BaseCombatant,
        damageService: DamageService,
    ): Promise<AbstractTrigger<GameplayData> | null> {
        await combatant.processDebuffs(damageService);
        return this.tryFinishBattle(attacker, target);
    }

    private async tryFinishBattle(
        attacker: BaseCombatant,
        target: BaseCombatant,
    ): Promise<AbstractTrigger<GameplayData> | null> {
        if (attacker.isAlive() && target.isAlive()) {
            return null;
        }

        if (!target.isAlive()) {
            Logger.log(`${attacker.name} WIN!`);
        } else {
            Logger.log(`${target.name} WIN!`);
        }

        await this.Emit(BattleFinishedEvent, this.abortSignal);
        return ToExit;
    }
}
