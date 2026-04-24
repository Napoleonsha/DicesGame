import { _decorator, Color, Component, instantiate, log, Node, Texture2D } from "cc";
import { HierarchicalContext } from "../../Global/HierarchicalContext";
import { PlayerProfile } from "../../Player/PlayerProfile";
import { DiceProvider } from "./DiceProvider";
import type { DiceRuntimeId } from "../Data/DiceRuntimeId";
import { DiceSceneRuntime } from "./DiceSceneRuntime";
import type { DiceFactoryRequest, IDiceRuntimeFactory } from "./Interfaces/IDiceRuntimeFactory";
import { ThrowableDice } from "./ThrowableDice";
import { RuntimeDice } from "../Data/RuntimeDice";
const { ccclass } = _decorator;

/**
 * Runtime dice factory to create dices in gameplay scenes
 */
@ccclass("DiceFactory")
export class DiceFactory extends Component implements IDiceRuntimeFactory {
    private diceSceneRuntime: DiceSceneRuntime = null;
    private diceProvider: DiceProvider = null;
    private playerProfile: PlayerProfile = null;
    private nextDiceId = 0;

    public initializeContext(context: HierarchicalContext): void {
        this.diceSceneRuntime = context.resolve(DiceSceneRuntime);
        this.playerProfile = context.resolve(PlayerProfile);
        this.diceProvider = context.resolve(DiceProvider);
    }

    public createDice(diceId: string): RuntimeDice {
        const runtimeId = this.createRuntimeDiceId();
        const runtimeDice = RuntimeDice.create(runtimeId, diceId, this.playerProfile, this.diceProvider);
        this.spawnAndRegisterRuntimeDice(runtimeDice);
        return runtimeDice;
    }

    public createDices(requests: ReadonlyArray<DiceFactoryRequest>): RuntimeDice[] {
        const createdDice: RuntimeDice[] = [];

        try {
            for (const request of requests) {
                createdDice.push(this.createDice(request.diceId));
            }
            return createdDice;
        } catch (error) {
            this.destroyCreatedDice(createdDice);
            throw error;
        }
    }

    private createRuntimeDiceId(): DiceRuntimeId {
        const runtimeId = `dice-${this.nextDiceId}`;
        this.nextDiceId += 1;
        return runtimeId;
    }

    private spawnAndRegisterRuntimeDice(runtimeDice: RuntimeDice): void {
        const diceNode = this.instantiateDiceNode();
        const throwableDice = this.resolveThrowableDiceOrThrow(diceNode, runtimeDice.item.id.value);
        this.applyDiceVisuals(runtimeDice, throwableDice);
        this.diceSceneRuntime.register(runtimeDice.runtimeId, throwableDice);
    }

    private instantiateDiceNode(): Node {
        const prefab = this.diceProvider.getDiceBasePrefab();
        const diceNode = instantiate(prefab);
        diceNode.setParent(this.node.parent, false);
        return diceNode;
    }

    private resolveThrowableDiceOrThrow(diceNode: Node, inventoryDiceId: string): ThrowableDice {
        const throwableDice = diceNode.getComponent(ThrowableDice);

        if (throwableDice === null) {
            diceNode.destroy();
            throw new Error(
                `Dice prefab for inventory dice '${inventoryDiceId}' should contain ThrowableDice component`,
            );
        }

        return throwableDice;
    }

    private destroyCreatedDice(createdDice: ReadonlyArray<RuntimeDice>): void {
        if (createdDice.length === 0) {
            return;
        }

        this.diceSceneRuntime.destroyDices(createdDice.map((cd) => cd.runtimeId));
    }

    private applyDiceVisuals(runtimeDice: RuntimeDice, dice: ThrowableDice): void {
        this.applyPrefix(runtimeDice, dice);
        this.applyBase(runtimeDice, dice);
        this.applySuffix(runtimeDice, dice);
    }

    private applyPrefix(runtimeDice: RuntimeDice, dice: ThrowableDice): void {
        var prefixData = runtimeDice.prefix;
        if (prefixData === null || prefixData.meta === null) return;

        if (prefixData.meta.color) {
            this.setColor(dice, "edgeColor", prefixData.meta.color, 1);
        }

        if (prefixData.meta.texture) {
            this.setTexture(dice, "texEdges", prefixData.meta.texture, 1);
        }
    }

    private applyBase(runtimeDice: RuntimeDice, dice: ThrowableDice): void {
        var baseData = runtimeDice.base;
        if (baseData === null || baseData.meta === null) return;

        if (baseData.meta.texture) {
            this.setTexture(dice, "texSides", baseData.meta.texture, 1);
        }
    }

    private applySuffix(runtimeDice: RuntimeDice, dice: ThrowableDice): void {
        var suffixData = runtimeDice.suffix;
        if (suffixData === null || suffixData.meta === null) return;

        if (suffixData.meta.texture) {
            this.setTexture(dice, "texDecal", suffixData.meta.texture, 1);
        }
    }

    private setColor(dice: ThrowableDice, textureProp: string, color: Color, passIdx: number) {
        dice.baseRenderer.material.setProperty(textureProp, color, passIdx);
    }

    private setTexture(dice: ThrowableDice, textureProp: string, texture: Texture2D, passIdx: number) {
        dice.baseRenderer.material.setProperty(textureProp, texture, passIdx);
    }
}
