import { _decorator, Camera, Component, EventMouse, EventTouch, geometry, Input, input, PhysicsSystem } from "cc";
import { CustomEvent, IReadonlyEvent } from "../../CustomEvent";
import type { DiceRuntimeId } from "../Data/DiceRuntimeId";
import { DiceSceneRuntime } from "./DiceSceneRuntime";
import type { IDiceSelector } from "./Interfaces/IDiceSelector";

const { ccclass, property } = _decorator;

const DICES_MASK = 1 << 1;

@ccclass("DiceSelector")
export class DiceSelector extends Component implements IDiceSelector {
    @property(Camera)
    camera: Camera = null;

    @property(DiceSceneRuntime)
    private diceSceneRuntime: DiceSceneRuntime = null;

    private _ray: geometry.Ray = new geometry.Ray();

    private _selectedDiceIds: Set<DiceRuntimeId> = new Set<DiceRuntimeId>();
    public get selectedDiceIds(): ReadonlySet<DiceRuntimeId> {
        return this._selectedDiceIds;
    }

    private _diceSelected = new CustomEvent<[DiceRuntimeId]>();
    public get diceSelected(): IReadonlyEvent<[DiceRuntimeId]> {
        return this._diceSelected.asReadonly();
    }

    private _diceDeselected = new CustomEvent<[DiceRuntimeId]>();
    public get diceDeselected(): IReadonlyEvent<[DiceRuntimeId]> {
        return this._diceDeselected.asReadonly();
    }

    public enable() {
        // input.on(Input.EventType.MOUSE_DOWN, this.onMouseClick, this);
        input.on(Input.EventType.TOUCH_START, this.onTouchStart, this);
    }

    public disable() {
        const selectedDiceIds = [...this._selectedDiceIds];
        for (const diceId of selectedDiceIds) {
            this.deselectDice(diceId);
        }

        // input.off(Input.EventType.MOUSE_DOWN, this.onMouseClick, this);
        input.off(Input.EventType.TOUCH_START, this.onTouchStart, this);
    }

    protected onDestroy(): void {
        // input.off(Input.EventType.MOUSE_DOWN, this.onMouseClick, this);
        input.off(Input.EventType.TOUCH_START, this.onTouchStart, this);
        this._diceSelected.clear();
        this._diceDeselected.clear();
    }

    private onMouseClick(event: EventMouse) {
        if (event.getButton() !== EventMouse.BUTTON_LEFT) return;
        this.handleClick(event.getLocationX(), event.getLocationY());
    }

    private onTouchStart(event: EventTouch) {
        this.handleClick(event.getLocationX(), event.getLocationY());
    }

    private handleClick(x: number, y: number) {
        this.camera.screenPointToRay(x, y, this._ray);

        if (!PhysicsSystem.instance.raycastClosest(this._ray, DICES_MASK)) {
            return;
        }

        const hit = PhysicsSystem.instance.raycastClosestResult;
        const diceId = this.sceneRuntime.tryGetDiceId(hit.collider.node);
        if (diceId === null) {
            return;
        }

        if (this._selectedDiceIds.has(diceId)) {
            this.deselectDice(diceId);
        } else {
            this.selectDice(diceId);
        }
    }

    private selectDice(diceId: DiceRuntimeId) {
        if (!diceId || this._selectedDiceIds.has(diceId)) {
            return;
        }

        this._selectedDiceIds.add(diceId);
        this._diceSelected.emit(diceId);
    }

    private deselectDice(diceId: DiceRuntimeId) {
        if (!diceId || !this._selectedDiceIds.has(diceId)) {
            return;
        }

        this._selectedDiceIds.delete(diceId);
        this._diceDeselected.emit(diceId);
    }

    public get runtime(): DiceSceneRuntime {
        return this.sceneRuntime;
    }

    private get sceneRuntime(): DiceSceneRuntime {
        if (this.diceSceneRuntime === null) {
            throw new Error("DiceSceneRuntime is not initialized");
        }

        return this.diceSceneRuntime;
    }
}
