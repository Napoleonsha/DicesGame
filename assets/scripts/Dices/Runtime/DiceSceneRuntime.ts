import { _decorator, Component, Node } from "cc";
import type { DiceRuntimeId } from "../Data/DiceRuntimeId";
import type { IDiceRuntime } from "./Interfaces/IDiceRuntime";
import { ThrowableDice } from "./ThrowableDice";

const { ccclass } = _decorator;

@ccclass("DiceSceneRuntime")
export class DiceSceneRuntime extends Component implements IDiceRuntime {
    private readonly _dicesById = new Map<DiceRuntimeId, ThrowableDice>();
    private readonly _idsByNode = new Map<Node, DiceRuntimeId>();

    protected onDestroy(): void {
        this._dicesById.clear();
        this._idsByNode.clear();
    }

    public register(diceId: DiceRuntimeId, dice: ThrowableDice): void {
        if (!diceId || !dice?.node?.isValid) {
            return;
        }

        this.unregister(diceId);

        const existingId = this._idsByNode.get(dice.node);
        if (existingId) {
            this.unregister(existingId);
        }

        this._dicesById.set(diceId, dice);
        this._idsByNode.set(dice.node, diceId);
    }

    public unregister(diceId: DiceRuntimeId): void {
        const dice = this._dicesById.get(diceId);
        if (dice?.node) {
            this._idsByNode.delete(dice.node);
        }

        this._dicesById.delete(diceId);
    }

    public tryGetDiceId(node: Node | null): DiceRuntimeId | null {
        if (!node?.isValid) {
            return null;
        }

        const diceId = this._idsByNode.get(node);
        if (!diceId) {
            return null;
        }

        const dice = this._dicesById.get(diceId);
        if (!dice?.node?.isValid || dice.node !== node) {
            this.unregister(diceId);
            return null;
        }

        return diceId;
    }

    public tryGetNode(diceId: DiceRuntimeId): Node | null {
        return this.tryGetThrowableDice(diceId)?.node ?? null;
    }

    public tryGetThrowableDice(diceId: DiceRuntimeId): ThrowableDice | null {
        const dice = this._dicesById.get(diceId);
        if (!dice?.node?.isValid) {
            this.unregister(diceId);
            return null;
        }

        return dice;
    }

    public destroyDice(diceId: DiceRuntimeId): void {
        const node = this.tryGetNode(diceId);
        this.unregister(diceId);

        if (node?.isValid) {
            node.destroy();
        }
    }

    public destroyDices(diceIds: ReadonlyArray<DiceRuntimeId>): void {
        for (const diceId of diceIds) {
            this.destroyDice(diceId);
        }
    }

    public setSelectable(diceIds: ReadonlyArray<DiceRuntimeId>, enabled: boolean): void {
        for (const diceId of diceIds) {
            const dice = this.tryGetThrowableDice(diceId);
            if (!dice?.node?.isValid) {
                continue;
            }

            dice.collider.enabled = enabled;
        }
    }
}
