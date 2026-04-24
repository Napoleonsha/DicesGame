import { AbstractTrigger } from "../../StateMachine/Base";
import { GameplayData } from "../GameplayData";
import { ToBeginTurn } from "../GameplayTriggers";
import { FarkleRulesConfig } from "./Farkle/Rules/FarkleRulesConfig";
import { CombatantConfig } from "../PlayerAndEnemies/CombatantConfig";
import { EnemyCombatant } from "../PlayerAndEnemies/EnemyCombatant";
import { PlayerCombatant } from "../PlayerAndEnemies/PlayerCombatant";
import { RegisterFarkleCombinations } from "./Farkle/Rules/RegisterFarkleCombination";
import { BattlePreparedEvent } from "../BattleDomainEvents";
import { BattleStateBase } from "./BattleStateBase";

export class PrepareState extends BattleStateBase {
    public async Evaluate(): Promise<AbstractTrigger<GameplayData>> {
        this.preparePlayer();
        this.prepareEnemy();
        this.prepareRules();
        this.prepareCombatants();
        await this.Emit(BattlePreparedEvent, this.abortSignal);
        return ToBeginTurn;
    }

    private preparePlayer() {
        const playerConfig = new CombatantConfig();
        playerConfig.maxHealth = 100;
        playerConfig.name = "PLAYER";
        playerConfig.attackModifier = 1;

        this.data.player = new PlayerCombatant(playerConfig);
    }

    private prepareEnemy() {
        const enemyConfig = new CombatantConfig();
        enemyConfig.maxHealth = 100;
        enemyConfig.name = "ENEMY";
        enemyConfig.attackModifier = 1;
        enemyConfig.autoDamage = 10;

        this.data.enemy = new EnemyCombatant(enemyConfig);
    }

    private prepareRules() {
        RegisterFarkleCombinations(new FarkleRulesConfig());
    }

    private prepareCombatants() {
        this.data.combatant = this.data.player;
        this.data.opponent = this.data.enemy;
    }
}
