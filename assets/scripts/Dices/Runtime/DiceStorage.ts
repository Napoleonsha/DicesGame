import { _decorator, Collider, Component, Node, Quat, RigidBody, tween, Vec3 } from "cc";
import type { DiceRuntimeId } from "../Data/DiceRuntimeId";
import { DiceSceneRuntime } from "./DiceSceneRuntime";
import type { IDiceStorage } from "./Interfaces/IDiceStorage";
import { DiceVisuals } from "./DiceVisuals";

const { ccclass, property } = _decorator;

@ccclass("DiceStorage")
export class DiceStorage extends Component implements IDiceStorage {
    @property(DiceSceneRuntime)
    private diceSceneRuntime: DiceSceneRuntime = null;

    @property(Vec3)
    private topLeftPosition: Vec3 = new Vec3();

    @property(Vec3)
    private offset: Vec3 = new Vec3(1, 0, 1);

    @property
    private snapDuration = 0.25;

    private readonly _storedDiceRows: DiceRuntimeId[][] = [];
    private readonly _anchorPosition: Vec3 = new Vec3();
    private readonly _fixedYaw = -90;
    private _activeBatchSize = 0;
    private _activeBatchStored = 0;

    public storeDice(diceId: DiceRuntimeId, batchSize = 1) {
        const dice = this.sceneRuntime.tryGetNode(diceId);
        if (!dice?.isValid) return;

        this.cleanupInvalidDices();
        this.makeVisualOnly(dice);

        const safeBatchSize = Math.max(1, batchSize | 0);
        this.ensureActiveRow(safeBatchSize);

        if (!this.hasStoredDice(diceId)) {
            this._storedDiceRows[this._storedDiceRows.length - 1].push(diceId);
        }
        this._activeBatchStored += 1;
        if (this._activeBatchStored >= this._activeBatchSize) {
            this.resetBatchState();
        }

        dice.setParent(this.node, true);
        this.applyGridPositions();
    }

    public removeDice(diceId: DiceRuntimeId) {
        if (!diceId) return;

        for (let row = 0; row < this._storedDiceRows.length; row++) {
            const index = this._storedDiceRows[row].indexOf(diceId);
            if (index === -1) continue;

            this._storedDiceRows[row].splice(index, 1);
            if (this._storedDiceRows[row].length === 0) {
                this._storedDiceRows.splice(row, 1);
            }

            this.resetBatchState();
            this.applyGridPositions();
            return;
        }
    }

    public clearStorage() {
        const storedDiceIds: DiceRuntimeId[] = [];
        for (const row of this._storedDiceRows) {
            storedDiceIds.push(...row);
        }
        if (storedDiceIds.length > 0) {
            this.sceneRuntime.destroyDices(storedDiceIds);
        }
        this._storedDiceRows.length = 0;
        this.resetBatchState();
    }

    private applyGridPositions() {
        this.cleanupInvalidDices();

        for (let row = 0; row < this._storedDiceRows.length; row++) {
            for (let column = 0; column < this._storedDiceRows[row].length; column++) {
                const dice = this.sceneRuntime.tryGetNode(this._storedDiceRows[row][column]);
                if (!dice?.isValid) continue;

                const slotPosition = this.getGridWorldPosition(row, column);
                const targetPosition = new Vec3(slotPosition.x, slotPosition.y, slotPosition.z);
                this.snapDice(dice, targetPosition);
            }
        }
    }

    private snapDice(dice: Node, targetPosition: Vec3) {
        const currentRotation = dice.getWorldRotation();
        const euler = new Vec3();
        Quat.toEuler(euler, currentRotation);
        const targetEuler = new Vec3(euler.x, this._fixedYaw, euler.z);
        const targetRotation = new Quat();
        Quat.fromEuler(targetRotation, targetEuler.x, targetEuler.y, targetEuler.z);
        dice.setWorldRotation(targetRotation);
        tween(dice).to(this.snapDuration, { worldPosition: targetPosition }).start();
    }

    private getGridWorldPosition(row: number, column: number): Vec3 {
        const anchor = this.getAnchorWorldPosition();

        return new Vec3(
            anchor.x + column * this.offset.x,
            anchor.y + row * this.offset.y,
            anchor.z + row * this.offset.z,
        );
    }

    private getAnchorWorldPosition(): Vec3 {
        const isZeroAnchor =
            this.topLeftPosition.x === 0 &&
            this.topLeftPosition.y === 0 &&
            this.topLeftPosition.z === 0;

        if (isZeroAnchor) {
            this.node.getWorldPosition(this._anchorPosition);
            return this._anchorPosition;
        }

        this._anchorPosition.set(this.topLeftPosition);
        return this._anchorPosition;
    }

    private makeVisualOnly(dice: Node) {
        const rigidBody = dice.getComponent(RigidBody);
        if (rigidBody) {
            rigidBody.enabled = false;
            if ((rigidBody as any).clearState) {
                (rigidBody as any).clearState();
            }
        }

        const colliders = dice.getComponents(Collider);
        for (const collider of colliders) {
            collider.enabled = false;
        }

        const diceVisuals = dice.getComponent(DiceVisuals);
        if (diceVisuals) {
            diceVisuals.applyDefaultVisuals();
        }
    }

    private cleanupInvalidDices() {
        let hasChanges = false;

        for (let row = this._storedDiceRows.length - 1; row >= 0; row--) {
            for (let column = this._storedDiceRows[row].length - 1; column >= 0; column--) {
                const diceId = this._storedDiceRows[row][column];
                if (this.sceneRuntime.tryGetNode(diceId)?.isValid !== true) {
                    this._storedDiceRows[row].splice(column, 1);
                    hasChanges = true;
                }
            }

            if (this._storedDiceRows[row].length === 0) {
                this._storedDiceRows.splice(row, 1);
                hasChanges = true;
            }
        }

        if (hasChanges) {
            this.resetBatchState();
        }
    }

    private hasStoredDice(diceId: DiceRuntimeId): boolean {
        for (const row of this._storedDiceRows) {
            if (row.indexOf(diceId) !== -1) {
                return true;
            }
        }
        return false;
    }

    private ensureActiveRow(batchSize: number) {
        if (
            this._activeBatchStored === 0 ||
            this._activeBatchSize !== batchSize ||
            this._storedDiceRows.length === 0
        ) {
            this._storedDiceRows.push([]);
            this._activeBatchSize = batchSize;
            this._activeBatchStored = 0;
        }
    }

    private resetBatchState() {
        this._activeBatchSize = 0;
        this._activeBatchStored = 0;
    }

    private get sceneRuntime(): DiceSceneRuntime {
        if (this.diceSceneRuntime === null) {
            throw new Error("DiceSceneRuntime is not initialized");
        }

        return this.diceSceneRuntime;
    }
}
