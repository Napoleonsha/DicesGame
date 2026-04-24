import { _decorator, BoxCollider, Component, Node, RigidBody, Vec3, Quat, MeshRenderer } from "cc";
const { ccclass, property } = _decorator;

@ccclass("SideData")
export class SideData {
    @property
    public side: number = 0;

    @property
    normal: Vec3 = new Vec3();
}

@ccclass("ThrowableDice")
export class ThrowableDice extends Component {
    @property({ type: Node, visible: true })
    private _model: Node = null;

    @property({ type: MeshRenderer, visible: true })
    private _baseRenderer: MeshRenderer = null;

    @property({ type: BoxCollider, visible: true })
    private _collider: BoxCollider = null;

    @property({ type: RigidBody, visible: true })
    private _rigidBody: RigidBody = null;

    @property({ type: [SideData], visible: true })
    private _sidesData: SideData[] = [];

    get model() {
        return this._model;
    }
    get baseRenderer() {
        return this._baseRenderer;
    }
    get collider() {
        return this._collider;
    }
    get rigidBody() {
        return this._rigidBody;
    }

    public rotateModelToSide(currentSide: number, wantedSide: number) {
        if (
            currentSide < 1 ||
            currentSide > this._sidesData.length ||
            wantedSide < 1 ||
            wantedSide > this._sidesData.length
        ) {
            throw new Error(`Dice have ${this._sidesData.length} sides, but you pass ${currentSide} or ${wantedSide}`);
        }

        const currentNormal = this._sidesData[currentSide - 1].normal;
        const wantedNormal = this._sidesData[wantedSide - 1].normal;

        if (!currentNormal || !wantedNormal) return;

        const from = currentNormal.clone().normalize();
        const to = wantedNormal.clone().normalize();
        const delta = new Quat();
        Quat.rotationTo(delta, to, from);
        const currentModelRotation = new Quat();
        this.model.getRotation(currentModelRotation);
        const finalRotation = new Quat();
        Quat.multiply(finalRotation, delta, currentModelRotation);
        this.model.setRotation(finalRotation);
    }

    public getCurrentSide(): { side: number; dot: number } {
        const worldRotation = new Quat();
        this.node.getWorldRotation(worldRotation);

        const worldUp = Vec3.UP;
        let bestSide = 0;
        let bestDot = -Infinity;

        for (let i = 0; i < this._sidesData.length; i++) {
            const worldNormal = new Vec3();
            Vec3.transformQuat(worldNormal, this._sidesData[i].normal, worldRotation);
            const dot = Vec3.dot(worldNormal, worldUp);

            if (dot > bestDot) {
                bestDot = dot;
                bestSide = i + 1;
            }
        }

        return { side: bestSide, dot: bestDot };
    }
}
