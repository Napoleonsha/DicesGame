import type { IBindableToPort } from "../../../Domain/IBindableToPort";
import {
    BattleFinishedEvent,
    BattlePreparedEvent,
    DamageAppliedEvent,
    type BattleDomainEvent,
    TurnStartedEvent,
} from "../../BattleDomainEvents";
import type { GameplayData } from "../../GameplayData";
import type { IBattlePresentationPort } from "./IBattlePresentationPort";
import type { IBattleView } from "./IBattleView";
import { BattleViewModel, EBattleSide, EBattleUiPhase } from "./BattleViewModel";

export class BattlePresenter implements IBindableToPort<IBattlePresentationPort> {
    private readonly _view: IBattleView;
    private _port: IBattlePresentationPort | null = null;
    private _model: BattleViewModel = BattleViewModel.Hidden;

    public constructor(view: IBattleView) {
        this._view = view;
    }

    public bind(port: IBattlePresentationPort): void {
        this.unbind();
        this._port = port;
        this._port.domainEvents.dispatched.on(this.handleDomainEvent, this);

        this._model = BattleViewModel.Hidden;
        this._view.render(this._model);
    }

    public unbind(): void {
        this._port?.domainEvents.dispatched.off(this.handleDomainEvent, this);
        this._model = BattleViewModel.Hidden;
        this._view.render(this._model);
        this._port = null;
    }

    private handleDomainEvent(event: BattleDomainEvent): void {
        this._model = this.reduceModel(this._model, event);
        this._view.render(this._model);
    }

    private reduceModel(current: BattleViewModel, event: BattleDomainEvent): BattleViewModel {
        if (event instanceof BattlePreparedEvent || event instanceof TurnStartedEvent) {
            return this.createModel(event.data, EBattleUiPhase.Running);
        }

        if (event instanceof DamageAppliedEvent) {
            return this.createModel(event.data, EBattleUiPhase.ResolvingDamage);
        }

        if (event instanceof BattleFinishedEvent) {
            return this.createModel(event.data, EBattleUiPhase.Finished);
        }

        return current;
    }

    private createModel(data: GameplayData, phase: EBattleUiPhase): BattleViewModel {
        const playerCurrentHealth = data.player?.currentHealth ?? 0;
        const playerMaxHealth = data.player?.maxHealth ?? 0;
        const enemyCurrentHealth = data.enemy?.currentHealth ?? 0;
        const enemyMaxHealth = data.enemy?.maxHealth ?? 0;

        return new BattleViewModel(
            phase,
            this.getActiveSide(data),
            phase !== EBattleUiPhase.Hidden,
            playerCurrentHealth,
            playerMaxHealth,
            this.getHealthProgress(playerCurrentHealth, playerMaxHealth),
            enemyCurrentHealth,
            enemyMaxHealth,
            this.getHealthProgress(enemyCurrentHealth, enemyMaxHealth),
        );
    }

    private getActiveSide(data: GameplayData): EBattleSide {
        if (data.combatant === data.player) {
            return EBattleSide.Player;
        }

        if (data.combatant === data.enemy) {
            return EBattleSide.Enemy;
        }

        return EBattleSide.None;
    }

    private getHealthProgress(currentHealth: number, maxHealth: number): number {
        if (maxHealth <= 0) {
            return 0;
        }

        const progress = currentHealth / maxHealth;
        return Math.max(0, Math.min(1, progress));
    }
}
