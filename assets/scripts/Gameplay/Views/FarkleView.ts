import { _decorator, Button, Component, Node, RichText, tween, Vec3 } from "cc";
import { CustomEvent } from "../../CustomEvent";
import { FarkleIntents, type FarkleIntent } from "../UI/Farkle/FarkleIntent";
import type { IFarkleEffectsView, IFarkleView } from "../UI/Farkle/IFarkleView";
import { FarkleViewModel } from "../UI/Farkle/FarkleViewModel";
import { FarklePopup } from "./FarklePopup";
const { ccclass, property } = _decorator;

@ccclass("FarkleView")
export class FarkleView extends Component implements IFarkleView, IFarkleEffectsView {
    @property(RichText)
    private currentScoreField: RichText = null;

    @property(RichText)
    private totalScoreField: RichText = null;

    @property(RichText)
    private flyingScorePopupField: RichText = null;

    @property(Button)
    private rollButton: Button = null;

    @property(Button)
    private scoreAndRollButton: Button = null;

    @property(Button)
    private scoreAndPassButton: Button = null;

    @property(Node)
    private mainUiRoot: Node = null;

    @property(FarklePopup)
    private farklePopup: FarklePopup = null;

    private readonly _intents = new CustomEvent<[FarkleIntent]>();
    private _model: FarkleViewModel = FarkleViewModel.Initial;
    private _isAnimating: boolean = false;

    public get intents() {
        return this._intents.asReadonly();
    }

    protected onEnable(): void {
        this.rollButton.click.on(this.handleRollClicked, this);
        this.scoreAndRollButton.click.on(this.handleScoreAndRollClicked, this);
        this.scoreAndPassButton.click.on(this.handleScoreAndPassClicked, this);
        this.farklePopup.rerollButtonClicked.on(this.handlePopupRerollClicked, this);
        this.farklePopup.continueButtonClicked.on(this.handlePopupContinueClicked, this);
    }

    protected onDisable(): void {
        this.rollButton.click.off(this.handleRollClicked, this);
        this.scoreAndRollButton.click.off(this.handleScoreAndRollClicked, this);
        this.scoreAndPassButton.click.off(this.handleScoreAndPassClicked, this);
        this.farklePopup.rerollButtonClicked.off(this.handlePopupRerollClicked, this);
        this.farklePopup.continueButtonClicked.off(this.handlePopupContinueClicked, this);
    }

    private handleRollClicked(): void {
        if (this._isAnimating) {
            return;
        }

        this._intents.emit(FarkleIntents.Roll);
    }

    private handleScoreAndRollClicked(): void {
        if (this._isAnimating) {
            return;
        }

        this._intents.emit(FarkleIntents.ScoreAndRoll);
    }

    private handleScoreAndPassClicked(): void {
        if (this._isAnimating) {
            return;
        }

        this._intents.emit(FarkleIntents.ScoreAndPass);
    }

    private handlePopupRerollClicked(): void {
        this._intents.emit(FarkleIntents.FarkleReroll);
    }

    private handlePopupContinueClicked(): void {
        this._intents.emit(FarkleIntents.FarkleContinue);
    }

    public render(model: FarkleViewModel): void {
        this._model = model;
        this.applyScore(model);
        this.applyMainUiVisibility(model);
        this.applyScoreVisibility(model);
        this.applyActions(model);
        this.applyPopupVisibility(model);
    }

    private applyScore(model: FarkleViewModel): void {
        if (this._isAnimating) {
            return;
        }

        this.currentScoreField.string = model.currentScoreText;
        this.totalScoreField.string = model.totalScoreText;
    }

    private applyMainUiVisibility(model: FarkleViewModel): void {
        if (this.mainUiRoot) {
            this.mainUiRoot.active = model.mainUiVisible;
            return;
        }

        this.currentScoreField.node.active = model.mainUiVisible;
        this.totalScoreField.node.active = model.mainUiVisible;
    }

    private applyScoreVisibility(model: FarkleViewModel): void {
        this.currentScoreField.node.active = model.scoreVisible;
        this.totalScoreField.node.active = model.scoreVisible;
    }

    private applyActions(model: FarkleViewModel): void {
        this.setButtonState(this.rollButton, model.rollVisible, model.rollVisible);
        this.setButtonState(this.scoreAndRollButton, model.scoreActionsVisible, model.scoreActionsInteractable);
        this.setButtonState(this.scoreAndPassButton, model.scoreActionsVisible, model.scoreActionsInteractable);
    }

    private applyPopupVisibility(model: FarkleViewModel): void {
        if (model.popupVisible) {
            this.farklePopup.show();
            return;
        }

        this.farklePopup.hide();
    }

    private setButtonState(button: Button, visible: boolean, interactable: boolean): void {
        button.node.active = visible;
        button.interactable = interactable;
    }

    public playScoreFly(score: number): Promise<void> {
        if (this._isAnimating || score <= 0) {
            return Promise.resolve();
        }

        return new Promise((resolve) => {
            this._isAnimating = true;
            this.currentScoreField.string = "";

            const startNode = this.currentScoreField.node;
            const targetNode = this.totalScoreField.node;
            const flyingNode = this.flyingScorePopupField.node;

            if (!startNode || !targetNode || !flyingNode) {
                this._isAnimating = false;
                this.applyScore(this._model);
                resolve();
                return;
            }

            const parent = startNode.parent;
            if (!parent || parent !== targetNode.parent || parent !== flyingNode.parent) {
                this._isAnimating = false;
                this.applyScore(this._model);
                resolve();
                return;
            }

            const startPos = startNode.getPosition().clone();
            const targetPos = targetNode.getPosition().clone();

            this.flyingScorePopupField.string = `<b>+${score}</b>`;
            flyingNode.active = true;
            flyingNode.setPosition(startPos);
            flyingNode.setScale(new Vec3(0.1, 0.1, 0.1));

            tween(flyingNode)
                .to(
                    0.2,
                    {
                        position: startPos.add(new Vec3(0, 50, 0)),
                        scale: new Vec3(1.2, 1.2, 1.2),
                    },
                    { easing: "backOut" },
                )
                .parallel(
                    tween().to(0.5, { position: targetPos }, { easing: "quadOut" }),
                    tween().to(0.3, { scale: new Vec3(1.0, 1.0, 1.0) }, { easing: "quadOut" }),
                )
                .to(0.2, { scale: new Vec3(0.8, 0.8, 0.8) })
                .to(0.1, { scale: new Vec3(0, 0, 0) })
                .call(() => {
                    flyingNode.active = false;
                    this._isAnimating = false;
                    this.applyScore(this._model);
                    resolve();
                })
                .start();
        });
    }
}
