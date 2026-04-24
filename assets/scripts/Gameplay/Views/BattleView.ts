import { _decorator, Component, Node, ProgressBar, Prefab, instantiate, Vec3, tween, RichText } from "cc";
import { Logger } from "Game/Dev/Logger";
import type { IBattleEffectsView, IBattleView } from "../UI/Battle/IBattleView";
import { BattleViewModel, EBattleSide } from "../UI/Battle/BattleViewModel";
const { ccclass, property } = _decorator;

@ccclass("BattleView")
export class BattleView extends Component implements IBattleView, IBattleEffectsView {
    @property(Node)
    private root: Node = null;

    @property(ProgressBar)
    private playerHealthBar: ProgressBar = null;

    @property(ProgressBar)
    private enemyHealthBar: ProgressBar = null;

    @property(Prefab)
    private damagePopupPrefab: Prefab = null;

    private damageQueue: Array<{ targetSide: EBattleSide; damage: number }> = [];
    private isPlayingAnimation: boolean = false;
    private popupPool: Node[] = [];

    public render(model: BattleViewModel): void {
        if (this.root) {
            this.root.active = model.visible;
        }

        if (this.playerHealthBar) {
            this.playerHealthBar.progress = model.playerHealthProgress;
        }

        if (this.enemyHealthBar) {
            this.enemyHealthBar.progress = model.enemyHealthProgress;
        }
    }

    public cancelAllPopups(): void {
        this.damageQueue = [];
        this.isPlayingAnimation = false;
        for (let i = 0; i < this.popupPool.length; i++) {
            this.popupPool[i].active = false;
        }
    }

    public showDamagePopup(targetSide: EBattleSide, damage: number): void {
        this.damageQueue.push({ targetSide, damage });
        if (!this.isPlayingAnimation) {
            this.processDamageQueue();
        }
        Logger.log(`${targetSide} damaged ${damage}`);
    }

    private async processDamageQueue(): Promise<void> {
        while (this.damageQueue.length > 0) {
            const popupData = this.damageQueue.shift();
            if (!popupData) continue;

            this.isPlayingAnimation = true;
            await this.showDamagePopupInternal(popupData.targetSide, popupData.damage);
        }
        this.isPlayingAnimation = false;
    }

    private getPooledPopup(): Node | null {
        for (let i = 0; i < this.popupPool.length; i++) {
            if (!this.popupPool[i].active) {
                return this.popupPool[i];
            }
        }
        return null;
    }

    private async showDamagePopupInternal(targetSide: EBattleSide, damage: number): Promise<void> {
        if (!this.damagePopupPrefab) {
            Logger.warn("Damage popup prefab not set");
            return;
        }

        const targetHealthBar = targetSide === EBattleSide.Player 
            ? this.playerHealthBar?.node 
            : this.enemyHealthBar?.node;
        
        if (!targetHealthBar) {
            Logger.warn(`Health bar for side ${targetSide} not set`);
            return;
        }

        let popupNode = this.getPooledPopup();
        if (!popupNode) {
            popupNode = instantiate(this.damagePopupPrefab);
            this.popupPool.push(popupNode);
        }
        
        const canvas = targetHealthBar.parent;
        popupNode.setParent(canvas);
        popupNode.active = true;

        const startY = (targetSide === EBattleSide.Player ? 40 : -40);
        const startPos = targetHealthBar.getPosition().clone().add(new Vec3(0, startY, 0));
        popupNode.setPosition(startPos);

        const label = popupNode.getComponent(RichText);
        if (label) {
            const absDamage = Math.abs(damage);
            label.string = `-${absDamage}`;
        }

        return new Promise<void>((resolve) => {
            const endY = (targetSide === EBattleSide.Player ? 60 : -60);
            const endPos = startPos.clone().add(new Vec3(0, endY, 0));

            popupNode.setScale(new Vec3(0.1, 0.1, 1));
            popupNode.setPosition(startPos);

            tween(popupNode)
                .to(0.25, { scale: new Vec3(1.05, 1.05, 1) }, { easing: 'quadOut' })
                .to(0.15, { scale: new Vec3(1, 1, 1) }, { easing: 'quadInOut' })
                .to(0.3, { position: endPos }, { easing: 'quadOut' })
                .to(0.25, { scale: new Vec3(0, 0, 0) }, { easing: 'quadInOut' })
                .call(() => {
                    popupNode.active = false;
                    resolve();
                })
                .start();
        });
    }
}
