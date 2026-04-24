import { _decorator, Component } from "cc";
import type { DiceRuntimeId } from "../Data/DiceRuntimeId";
import { DiceSceneRuntime } from "./DiceSceneRuntime";
import { DiceSelector } from "./DiceSelector";
import { DiceVisuals } from "./DiceVisuals";

const { ccclass, property } = _decorator;

@ccclass("DiceSelectorView")
export class DiceSelectorView extends Component {
    @property(DiceSelector)
    private diceSelector: DiceSelector = null;

    @property(DiceSceneRuntime)
    private diceSceneRuntime: DiceSceneRuntime = null;

    protected onEnable(): void {
        if (!this.diceSelector) return;

        this.diceSelector.diceSelected.on(this.onDiceSelected, this);
        this.diceSelector.diceDeselected.on(this.onDiceDeselected, this);

        for (const diceId of this.diceSelector.selectedDiceIds) {
            this.applyVisuals(diceId, true);
        }
    }

    protected onDisable(): void {
        if (!this.diceSelector) return;

        for (const diceId of this.diceSelector.selectedDiceIds) {
            this.applyVisuals(diceId, false);
        }

        this.diceSelector.diceSelected.off(this.onDiceSelected, this);
        this.diceSelector.diceDeselected.off(this.onDiceDeselected, this);
    }

    private onDiceSelected(diceId: DiceRuntimeId): void {
        this.applyVisuals(diceId, true);
    }

    private onDiceDeselected(diceId: DiceRuntimeId): void {
        this.applyVisuals(diceId, false);
    }

    private applyVisuals(diceId: DiceRuntimeId, selected: boolean): void {
        const dice = this.sceneRuntime.tryGetNode(diceId);
        if (!dice) return;

        const diceVisuals = dice.getComponent(DiceVisuals);
        if (!diceVisuals) return;

        if (selected) {
            diceVisuals.applySelectedVisuals();
        } else {
            diceVisuals.applyDefaultVisuals();
        }
    }

    private get sceneRuntime(): DiceSceneRuntime {
        const sceneRuntime = this.diceSceneRuntime ?? this.diceSelector?.runtime;
        if (sceneRuntime === null || sceneRuntime === undefined) {
            throw new Error("DiceSceneRuntime is not initialized");
        }

        return sceneRuntime;
    }
}
