import { _decorator, RigidBody, Vec3, Node } from "cc";
import { DiceThrowerBase } from "./DiceThrowerBase";
const { ccclass, property } = _decorator;

@ccclass("DiceThrower")
export class DiceThrower extends DiceThrowerBase {
    @property(Node)
    private throwPivot: Node = null;

    @property
    private spawnSpread = 0.5;

    @property
    private forwardImpulse = 5;

    @property
    private forwardImpulseJitter = 2;

    @property
    private sideImpulse = 1;

    @property
    private sideSecondImpulse = 1;

    @property
    private upwardImpulse = 3;

    @property
    private upwardImpulseJitter = 2;

    @property
    private upwardSecondImpulse = 1;

    throwDice(dice: Node): Node {
        this.node.addChild(dice);

        const pivot = this.throwPivot ?? this.node;
        const pivotPos = pivot.getWorldPosition();
        const forward = pivot.forward.clone().normalize();
        const right = pivot.right.clone().normalize();
        const up = pivot.up.clone().normalize();

        const spawnPos = pivotPos
            .clone()
            .add(right.clone().multiplyScalar(this.randRange(-this.spawnSpread, this.spawnSpread)))
            .add(up.clone().multiplyScalar(this.randRange(0, this.spawnSpread)))
            .add(forward.clone().multiplyScalar(this.randRange(-this.spawnSpread, this.spawnSpread)));
        dice.setWorldPosition(spawnPos);

        dice.setRotationFromEuler(this.randRange(0, 360), this.randRange(0, 360), this.randRange(0, 360));

        const rb = dice.getComponent(RigidBody);
        if (!rb) return dice;

        const mainImpulse = this.getImpulseWithJitter(forward, this.forwardImpulse, this.forwardImpulseJitter)
            .add(this.getImpulseWithJitter(up, this.upwardImpulse, this.upwardImpulseJitter))
            .add(right.clone().multiplyScalar(this.randRange(-this.sideImpulse, this.sideImpulse)));

        const secondImpulse = up
            .clone()
            .multiplyScalar(this.randRange(-this.upwardSecondImpulse, this.upwardSecondImpulse))
            .add(right.clone().multiplyScalar(this.randRange(-this.sideSecondImpulse, this.sideSecondImpulse)));

        const mainImpulsePoint = Vec3.ZERO;
        const secondImpulsePoint = spawnPos
            .clone()
            .add(new Vec3(this.randRange(-0.2, 0.2), this.randRange(-0.2, 0.2), this.randRange(-0.2, 0.2)));

        rb.applyImpulse(mainImpulse, mainImpulsePoint);
        rb.applyImpulse(secondImpulse, secondImpulsePoint);

        return dice;
    }

    private randRange(min: number, max: number) {
        return min + Math.random() * (max - min);
    }

    private getImpulseWithJitter(dir: Vec3, impulse: number, jitter: number) {
        return dir.clone().multiplyScalar(impulse + this.randRange(0, jitter));
    }
}
