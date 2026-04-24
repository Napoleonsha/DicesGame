import { _decorator, Component, log, PhysicsSystem, Quat, randomRange, RigidBody, Vec3 } from "cc";
import { DiceSceneRuntime } from "./DiceSceneRuntime";
import { DiceToRoll } from "../Data/DiceToRoll";
import { DiceThrowerBase } from "./DiceThrowerBase";
import { ThrowableDice } from "./ThrowableDice";
import { CustomEvent, IReadonlyEvent } from "../../CustomEvent";
const { ccclass, property } = _decorator;

const MAX_STEPS_PER_SIMULATION = 1000;
const SIMULATION_PATIENCE = 3;
const STEPS_TO_COUNT_AS_COMPLETED = 10;
const LINEAR_THRESHOLD = 0.15;
const ANGULAR_THRESHOLD = 0.15;
const MIN_PHYSICS_SIMULATION_STEP = 0.001;

@ccclass("DiceRollRecorder")
export class DiceRollRecorder extends Component {
    @property({ type: DiceThrowerBase })
    private diceThrower: DiceThrowerBase = null;

    @property(DiceSceneRuntime)
    private diceSceneRuntime: DiceSceneRuntime = null;

    @property
    private repulseHeight: number = 0.3;

    @property
    private repulsePower: number = 3;

    public lastRecordedRollGroup: DiceRollGroup = null;
    private processingRollGroups: ProcessingRollGroup[] = [];

    private diceLinearVelocity: Vec3 = new Vec3();
    private diceAngularVelocity: Vec3 = new Vec3();
    private zeroVelocity: Vec3 = new Vec3();

    private readonly _rollCalculated = new CustomEvent<[]>();
    public get rollCalculated(): IReadonlyEvent<[]> {
        return this._rollCalculated.asReadonly();
    }

    protected onDestroy(): void {
        this.unscheduleAllCallbacks();
    }

    public async calculateDiceRolls(
        dicesToRoll: ReadonlyArray<DiceToRoll>,
        recordStep: number,
        safeDelay: number,
    ): Promise<DiceRollGroup> {
        const diceAmount = dicesToRoll.length;
        if (diceAmount < 1) {
            throw new Error("Incorrect dice amount to throw");
        }

        log(`Begin dices roll record for ${diceAmount} amount`);

        const physicsSimulationStep = Math.max(recordStep, MIN_PHYSICS_SIMULATION_STEP);
        let completedRollGroup: DiceRollGroup = null;
        let completedStepsCount = 0;

        const physics = PhysicsSystem.instance;
        const initialAutoSimulation = physics.autoSimulation;
        const initialPhysicsSimulationStep = physics.fixedTimeStep;
        const initialSubsteps = physics.maxSubSteps;
        physics.autoSimulation = false;
        physics.fixedTimeStep = physicsSimulationStep;
        physics.maxSubSteps = 2;

        try {
            for (let patience = 0; patience < SIMULATION_PATIENCE; patience += 1) {
                let nextDiceRegisterTime = 0;
                let elapsedSimulationTime = 0;
                let diceIdx = 0;
                let stepsCount = 0;
                const trackedDices: TrackedDice[] = [];
                const rollGroup = new DiceRollGroup(diceAmount);
                const processingRollGroup = new ProcessingRollGroup(rollGroup);
                this.processingRollGroups = [processingRollGroup];

                try {
                    do {
                        stepsCount += 1;

                        if (diceIdx < diceAmount && nextDiceRegisterTime <= elapsedSimulationTime) {
                            const trackerDice = this.createAndRegisterDice(
                                diceIdx,
                                dicesToRoll[diceIdx],
                                processingRollGroup,
                            );
                            trackedDices.push(trackerDice);
                            diceIdx += 1;
                            nextDiceRegisterTime = elapsedSimulationTime + safeDelay;
                        }

                        this.processingRollGroups = this.processingRollGroups.filter(this.processRollGroup, this);
                        physics.step(physicsSimulationStep);
                        elapsedSimulationTime += physicsSimulationStep;
                    } while (this.processingRollGroups.length > 0 && stepsCount < MAX_STEPS_PER_SIMULATION);
                } catch (error) {
                    this.resetAttemptDices(trackedDices);
                    throw error;
                } finally {
                    this.processingRollGroups = [];
                }

                const isCompleted = diceIdx >= diceAmount && processingRollGroup.trackedDices.length === 0;
                if (isCompleted) {
                    completedRollGroup = rollGroup;
                    completedStepsCount = stepsCount;
                    break;
                }

                log(
                    `Dices roll record attempt ${patience + 1}/${SIMULATION_PATIENCE} did not complete in ${stepsCount} steps. Trying roll simulation again`,
                );
                this.resetAttemptDices(trackedDices);
            }

            if (completedRollGroup === null) {
                throw new Error("Rolling dices took too long to complete");
            }

            log(`Dices roll record completed for ${completedStepsCount} steps!`);

            this.lastRecordedRollGroup = completedRollGroup;
            this._rollCalculated.emit();
            return completedRollGroup;
        } finally {
            this.processingRollGroups = [];
            physics.autoSimulation = initialAutoSimulation;
            physics.fixedTimeStep = initialPhysicsSimulationStep;
            physics.maxSubSteps = initialSubsteps;
        }
    }

    private createAndRegisterDice(
        recordIndex: number,
        diceToRoll: DiceToRoll,
        processingRollGroup: ProcessingRollGroup,
    ): TrackedDice {
        const throwableDice = this.sceneRuntime.tryGetThrowableDice(diceToRoll.runtimeId);

        if (throwableDice === null) {
            throw new Error(`Scene dice '${diceToRoll.runtimeId}' was not created before roll recording`);
        }

        this.prepareDiceForSimulation(throwableDice);

        const diceNode = this.diceThrower.throwDice(throwableDice.node);
        diceNode.name = `Dice ${recordIndex + 1}`;
        diceNode.setParent(this.node);
        throwableDice.model.active = false;

        const trackedDice = new TrackedDice(recordIndex, throwableDice);
        processingRollGroup.trackedDices.push(trackedDice);

        return trackedDice;
    }

    private processRollGroup(processingRollGroup: ProcessingRollGroup): boolean {
        processingRollGroup.trackedDices = processingRollGroup.trackedDices.filter((trackedDice) => {
            const rollRecord = processingRollGroup.rollGroup.rollRecords[trackedDice.recordIndex];

            if (trackedDice.stopSteps >= STEPS_TO_COUNT_AS_COMPLETED) {
                // If dice stuck on top of other - throw it in air
                if (trackedDice.dice.node.getWorldPosition().y > this.repulseHeight) {
                    trackedDice.dice.rigidBody.applyImpulse(
                        Vec3.UP.clone().multiplyScalar(this.repulsePower),
                        new Vec3(randomRange(-0.5, 0.5), randomRange(-0.5, 0.5), randomRange(-0.5, 0.5)),
                    );
                    trackedDice.stopSteps = 0;
                    return true;
                }

                const result = trackedDice.dice.getCurrentSide();

                // Force pushing dice down
                if (result.dot < 0.95) {
                    trackedDice.dice.rigidBody.applyImpulse(Vec3.UP.clone().multiplyScalar(-1 * 10), Vec3.ZERO);
                    trackedDice.stopSteps = 0;
                    return true;
                }

                // Record completed
                rollRecord.side = result.side;

                return false;
            }

            const isDiceStopped = this.isDiceStopped(trackedDice.dice.rigidBody);
            if (isDiceStopped) {
                if (trackedDice.stopSteps === 0) {
                    this.recordStep(rollRecord, trackedDice);
                }
                trackedDice.stopSteps += 1;
            } else {
                trackedDice.stopSteps = 0;
                this.recordStep(rollRecord, trackedDice);
            }

            return true;
        });

        if (processingRollGroup.trackedDices.length === 0) {
            return false;
        }

        return true;
    }

    private recordStep(rollRecord: DiceRollRecord, trackedDice: TrackedDice) {
        const recordStep = new DiceRollStep(
            trackedDice.dice.node.getWorldPosition(),
            trackedDice.dice.node.getWorldRotation(),
        );
        rollRecord.addStep(recordStep);
    }

    private resetAttemptDices(trackedDices: ReadonlyArray<TrackedDice>): void {
        for (const trackedDice of trackedDices) {
            if (!trackedDice.dice?.node?.isValid) {
                continue;
            }

            this.prepareDiceForSimulation(trackedDice.dice);
        }
    }

    private prepareDiceForSimulation(throwableDice: ThrowableDice): void {
        throwableDice.model.active = false;
        throwableDice.collider.enabled = true;
        throwableDice.rigidBody.enabled = true;
        throwableDice.rigidBody.isStatic = false;
        this.clearRigidBodyState(throwableDice.rigidBody);
    }

    private clearRigidBodyState(diceRigidBody: RigidBody): void {
        diceRigidBody.clearState();
    }

    private isDiceStopped(diceRigidBody: RigidBody) {
        diceRigidBody.getLinearVelocity(this.diceLinearVelocity);
        diceRigidBody.getAngularVelocity(this.diceAngularVelocity);
        return (
            this.diceLinearVelocity.lengthSqr() < LINEAR_THRESHOLD &&
            this.diceAngularVelocity.lengthSqr() < ANGULAR_THRESHOLD
        );
    }

    private get sceneRuntime(): DiceSceneRuntime {
        if (this.diceSceneRuntime === null) {
            throw new Error("DiceSceneRuntime is not initialized");
        }

        return this.diceSceneRuntime;
    }
}

class TrackedDice {
    public readonly recordIndex: number;
    public readonly dice: ThrowableDice;
    public stopSteps: number = 0;
    constructor(recordIndex: number, dice: ThrowableDice) {
        this.recordIndex = recordIndex;
        this.dice = dice;
    }
}

export class DiceRollStep {
    public readonly position: Vec3;
    public readonly rotation: Quat;
    constructor(position: Vec3, rotation: Quat) {
        this.position = position;
        this.rotation = rotation;
    }
}

export class DiceRollRecord {
    public readonly steps: DiceRollStep[];
    public side: number = 1;
    constructor() {
        this.steps = [];
    }

    public addStep(step: DiceRollStep): void {
        this.steps.push(step);
    }
}

export class DiceRollGroup {
    public readonly rollRecords: DiceRollRecord[];
    constructor(size: number) {
        this.rollRecords = new Array<DiceRollRecord>(size);
        for (let i = 0; i < size; i += 1) {
            this.rollRecords[i] = new DiceRollRecord();
        }
    }

    public setDiceRollRecord(recordIndex: number, rollRecord: DiceRollRecord): void {
        this.rollRecords[recordIndex] = rollRecord;
    }
}

class ProcessingRollGroup {
    public readonly rollGroup: DiceRollGroup;
    public trackedDices: TrackedDice[] = [];
    constructor(rollGroup: DiceRollGroup) {
        this.rollGroup = rollGroup;
    }
}
