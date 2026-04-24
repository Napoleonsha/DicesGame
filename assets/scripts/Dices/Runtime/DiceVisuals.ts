import { _decorator, Color, Component, MeshRenderer, tween, Vec4 } from "cc";
import { DecalSidesMap } from "../Data/DecalSidesMap";
const { ccclass, property, string } = _decorator;

@ccclass("DiceVisuals")
export class DiceVisuals extends Component {
    @property({ type: MeshRenderer, visible: true })
    private _meshRenderer: MeshRenderer = null;

    @property({ visible: true })
    private _lineWidthProp: string = "lineWidth";

    @property({ visible: true })
    private _lineColorProp: string = "outlineColor";

    @property({ visible: true })
    private _stopProgressProp: string = "stopProgress";

    @property({ visible: true })
    private _excludeColorProp: string = "excludeColor";

    @property({ visible: true })
    private _selectedLineWidth = 10;

    @property({ visible: true })
    private _selectedLineColor: Color = null;

    @property({ visible: true })
    private _defaultLineWidth = 1;

    @property({ visible: true })
    private _defaultLineColor: Color = null;

    private readonly _excludeColorValue = new Vec4(1, 0, 1, 1);

    public get meshRenderer(): MeshRenderer {
        return this._meshRenderer;
    }

    public get selectedLineWidth(): number {
        return this._selectedLineWidth;
    }

    public get selectedLineColor(): Color {
        return this._selectedLineColor;
    }

    public get defaultLineWidth(): number {
        return this._defaultLineWidth;
    }

    public get defaultLineColor(): Color {
        return this._defaultLineColor;
    }

    protected start(): void {
        this.applyDefaultVisuals();
        this.resetRollVisuals();
    }

    public applyDefaultVisuals() {
        const meshRenderer = this.meshRenderer;
        if (meshRenderer && meshRenderer.material) {
            meshRenderer.material.setProperty(this._lineWidthProp, this._defaultLineWidth, 0);
            meshRenderer.material.setProperty(this._lineColorProp, this._defaultLineColor, 0);
        }
    }

    public applySelectedVisuals() {
        const meshRenderer = this.meshRenderer;
        if (meshRenderer && meshRenderer.material) {
            meshRenderer.material.setProperty(this._lineWidthProp, this._selectedLineWidth, 0);
            meshRenderer.material.setProperty(this._lineColorProp, this._selectedLineColor, 0);
        }
    }

    public applyRolledSideVisuals(side: number): void {
        const meshRenderer = this.meshRenderer;
        const excludeColor = DecalSidesMap[side];
        if (!meshRenderer?.material || !excludeColor) {
            return;
        }

        this._excludeColorValue.set(excludeColor.x, excludeColor.y, excludeColor.z, 1);
        meshRenderer.material.setProperty(this._excludeColorProp, this._excludeColorValue, 1);
        this.animateStopProgress(meshRenderer);

    }

    private animateStopProgress(meshRenderer: MeshRenderer) {
        const mat = meshRenderer.material;
        const state = { value: 0 };
        tween(state)
            .to(0.3, { value: 1 }, {
                onUpdate: () => {
                    mat.setProperty(this._stopProgressProp, state.value, 1);
                },
            })
            .start();
    }

    public resetRollVisuals(): void {
        const meshRenderer = this.meshRenderer;
        if (!meshRenderer?.material) {
            return;
        }

        meshRenderer.material.setProperty(this._stopProgressProp, 0, 1);
    }
}
