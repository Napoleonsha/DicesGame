import { _decorator, Component, log, Node, Quat, Vec3 } from "cc";
import { DiceFactory } from "./DiceFactory";
import { DiceSceneRuntime } from "./DiceSceneRuntime";
import { DiceToRoll } from "../Data/DiceToRoll";
import type { IDiceRoller } from "./Interfaces/IDiceRoller";
import { DiceRollGroup, DiceRollRecord, DiceRollRecorder, DiceRollStep } from "./DiceRollRecorder";
import { CustomEvent, IReadonlyEvent } from "../../CustomEvent";

const { ccclass, property, float } = _decorator;

class DiceReplay {
    public readonly dice: Node;
    public readonly record: DiceRollRecord;
    public stepIdx: number;

    get isCompleted(): boolean {
        return this.stepIdx >= this.record.steps.length - 1;
    }

    constructor(dice: Node, record: DiceRollRecord) {
        this.dice = dice;
        this.record = record;
        this.stepIdx = -1;
    }
}

@ccclass("DiceRollPlayer")
export class DiceRollPlayer extends Component implements IDiceRoller {
    @property(DiceFactory)
    private diceFactoryComponent: DiceFactory = null;

    @property(DiceRollRecorder)
    private diceRollRecorder: DiceRollRecorder = null;

    @property(DiceSceneRuntime)
    private diceSceneRuntime: DiceSceneRuntime = null;

    @property({ min: 0.1, max: 10 })
    private playbackSpeedMult: number = 1;

    @float
    private delayBetweenDices: number = 0.3;

    @float
    private recordAndPlaybackStep: number = 0.05;

    private replayActive = false;
    private rollInProgress = false;
    private activeReplays: DiceReplay[] = [];
    private replayElapsedTime = 0;

    private interpolatedPosition: Vec3 = new Vec3();
    private interpolatedRotation: Quat = new Quat();

    private readonly _rolled = new CustomEvent<[]>();
    public get rolled(): IReadonlyEvent<[]> {
        return this._rolled.asReadonly();
    }

    public get diceFactory(): DiceFactory {
        return this.diceFactoryComponent;
    }

    onDestroy(): void {
        this.unscheduleAllCallbacks();
    }

    update(dt: number): void {
        this.updateReplays(dt * this.playbackSpeedMult);
    }

    private updateReplays(dt: number) {
        if (!this.replayActive || this.activeReplays.length === 0) {
            if (this.replayActive) {
                this.replayActive = false;
                this.rollInProgress = false;
                this._rolled.emit();
            }

            return;
        }

        this.replayElapsedTime += dt;
        while (this.replayElapsedTime > this.recordAndPlaybackStep && this.activeReplays.length > 0) {
            this.activeReplays = this.activeReplays.filter(this.advanceReplayStep, this);
            this.replayElapsedTime -= this.recordAndPlaybackStep;
        }

        const t = Math.min(this.replayElapsedTime / this.recordAndPlaybackStep, 1);
        for (let i = 0; i < this.activeReplays.length; i += 1) {
            this.applyInterpolatedStep(this.activeReplays[i], t);
        }
    }

    public async rollDices(dicesToRoll: ReadonlyArray<DiceToRoll>): Promise<void> {
        if (dicesToRoll.length < 1) {
            log("Incorrect dice amount");
            throw new Error("Incorrect dice amount");
        }

        if (this.rollInProgress) {
            throw new Error("Dice roll is already in progress");
        }

        this.rollInProgress = true;

        try {
            const rollGroup = await this.diceRollRecorder.calculateDiceRolls(
                dicesToRoll,
                this.recordAndPlaybackStep,
                this.delayBetweenDices,
            );

            this.onDicesRollCalculated(dicesToRoll, rollGroup);
            return await this.waitForRollComplete();
        } catch (error) {
            this.rollInProgress = false;
            this.sceneRuntime.destroyDices(dicesToRoll.map((diceToRoll) => diceToRoll.runtimeId));
            throw error;
        }
    }

    private waitForRollComplete(): Promise<void> {
        return new Promise((resolve) => {
            this._rolled.once(() => resolve(), this);
        });
    }

    private onDicesRollCalculated(dicesToRoll: ReadonlyArray<DiceToRoll>, rollGroup: DiceRollGroup): void {
        this.activeReplays = [];

        log(`Begin dices roll replay for ${dicesToRoll.map((dice) => dice.wantedSide)}`);

        for (let i = 0; i < rollGroup.rollRecords.length; i += 1) {
            const rollRecord = rollGroup.rollRecords[i];
            this.scheduleOnce(
                () => this.startDiceReplay(i, dicesToRoll[i], rollRecord),
                i * (this.delayBetweenDices / this.playbackSpeedMult),
            );
        }

        this.replayElapsedTime = 0;
    }

    private startDiceReplay(idx: number, diceToRoll: DiceToRoll, rollRecord: DiceRollRecord) {
        this.replayActive = true;

        const throwableDice = this.sceneRuntime.tryGetThrowableDice(diceToRoll.runtimeId);
        if (throwableDice === null) {
            throw new Error(`Scene dice '${diceToRoll.runtimeId}' is not available for replay`);
        }

        const dice = throwableDice.node;
        dice.name = `Dice ${idx + 1}`;
        dice.setParent(this.node);

        throwableDice.model.active = true;
        throwableDice.rigidBody.enabled = false;
        throwableDice.collider.enabled = false;
        throwableDice.rotateModelToSide(rollRecord.side, diceToRoll.wantedSide);

        const replay = new DiceReplay(dice, rollRecord);
        this.activeReplays.push(replay);
        this.advanceReplayStep(replay);
    }

    private advanceReplayStep(replay: DiceReplay): boolean {
        if (replay.isCompleted) {
            log(`${replay.dice.name} replay completed`);
            return false;
        }

        replay.stepIdx += 1;

        const step = replay.record.steps[replay.stepIdx];
        this.applyStep(replay.dice, step);

        return true;
    }

    private applyInterpolatedStep(replay: DiceReplay, t: number): void {
        const currentStep = replay.record.steps[replay.stepIdx];
        const nextStep = replay.record.steps[replay.stepIdx + 1];

        if (!currentStep) {
            return;
        }

        if (!nextStep) {
            this.applyStep(replay.dice, currentStep);
            return;
        }

        Vec3.lerp(this.interpolatedPosition, currentStep.position, nextStep.position, t);
        Quat.slerp(this.interpolatedRotation, currentStep.rotation, nextStep.rotation, t);

        replay.dice.setWorldPosition(this.interpolatedPosition);
        replay.dice.setWorldRotation(this.interpolatedRotation);
    }

    private applyStep(dice: Node, step: DiceRollStep): void {
        dice.setWorldPosition(step.position);
        dice.setWorldRotation(step.rotation);
    }

    private get sceneRuntime(): DiceSceneRuntime {
        if (this.diceSceneRuntime === null) {
            throw new Error("DiceSceneRuntime is not initialized");
        }

        return this.diceSceneRuntime;
    }
}
