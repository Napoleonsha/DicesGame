import { EventSubscription } from "../../../Domain";
import type { IBindableToPort } from "../../../Domain/IBindableToPort";
import { CombatantAttackedEvent, DamageAppliedEvent, type BattleDomainEvent } from "../../BattleDomainEvents";
import type { IBattleAnimationsController } from "../../Views/IBattleAnimationsController";
import type { IBattlePresentationPort } from "./IBattlePresentationPort";
import type { IBattleEffectsView } from "./IBattleView";
import { EBattleSide } from "./BattleViewModel";

export class BattleEffectRunner implements IBindableToPort<IBattlePresentationPort> {
    private readonly _view: IBattleEffectsView;
    private readonly _animations: IBattleAnimationsController;
    private readonly _attackSub: EventSubscription<BattleDomainEvent, CombatantAttackedEvent>;
    private readonly _applyDamageSub: EventSubscription<BattleDomainEvent, DamageAppliedEvent>;
    private _port: IBattlePresentationPort | null = null;
    private _abortController: AbortController | null = null;

    constructor(view: IBattleEffectsView, animations: IBattleAnimationsController) {
        this._view = view;
        this._animations = animations;
        this._attackSub = new EventSubscription(CombatantAttackedEvent, this.handleAttackEvent, this);
        this._applyDamageSub = new EventSubscription(DamageAppliedEvent, this.handleDamageEvent, this);
    }

    public bind(port: IBattlePresentationPort): void {
        this.unbind();
        this._port = port;
        this._abortController = new AbortController();
        this._attackSub.bind(port.domainEvents);
        this._applyDamageSub.bind(port.domainEvents);
    }

    public unbind(): void {
        this._abortController?.abort();
        this._attackSub.unbind();
        this._applyDamageSub.unbind();
        this._port = null;
        this._abortController = null;
    }

    private handleAttackEvent(event: CombatantAttackedEvent): void {
        if (event.attacker !== event.data.enemy) {
            this._attackSub.complete();
            return;
        }

        this._animations.playEnemyAttack(this._abortController?.signal).then(
            () => this._attackSub.complete(),
            () => this._attackSub.complete(),
        );
    }

    private handleDamageEvent(event: DamageAppliedEvent): void {
        this.showDamagePopup(event);

        const animation = this.resolveAnimation(event);
        if (!animation) {
            this._applyDamageSub.complete();
            return;
        }

        animation(this._abortController?.signal)
            .then(
                () => this._applyDamageSub.complete(),
                () => this._applyDamageSub.complete(),
            );
    }

    private showDamagePopup(event: DamageAppliedEvent): void {
        const targetSide = this.resolveSide(event);
        if (targetSide === null) {
            return;
        }

        this._view.showDamagePopup(targetSide, event.damage);
    }

    private resolveAnimation(event: DamageAppliedEvent): ((abortSignal?: AbortSignal) => Promise<void>) | null {
        if (event.target === event.data.enemy) {
            return (abortSignal?: AbortSignal) => this._animations.playEnemyDamage(abortSignal);
        }

        return null;
    }

    private resolveSide(event: DamageAppliedEvent): EBattleSide | null {
        if (event.target === event.data.player) {
            return EBattleSide.Player;
        }

        if (event.target === event.data.enemy) {
            return EBattleSide.Enemy;
        }

        return null;
    }
}
