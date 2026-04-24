import { _decorator, Component, Node, AnimationManager, animation, log, SkeletalAnimation } from "cc";
import { IBattleAnimationsController } from "./IBattleAnimationsController";
import { abortable, delay } from "../../StateMachine/Helpers";
const { ccclass, property } = _decorator;

@ccclass("BattleAnimationsController")
export class BattleAnimationsController extends Component implements IBattleAnimationsController {
    @property(animation.AnimationController)
    private enemyAnimController: animation.AnimationController = null;

    @property
    private enemyAttackAnimationDuration = 300;

    @property
    private enemyDamageAnimationDuration = 300;

    public playEnemyAttack(abortSignal?: AbortSignal): Promise<void> {
        this.enemyAnimController.setValue("attack", true);
        return abortable(delay(this.enemyAttackAnimationDuration), abortSignal);
    }

    public playEnemyDamage(abortSignal?: AbortSignal): Promise<void> {
        this.enemyAnimController.setValue("damage", true);
        return abortable(delay(this.enemyDamageAnimationDuration), abortSignal);
    }
}
