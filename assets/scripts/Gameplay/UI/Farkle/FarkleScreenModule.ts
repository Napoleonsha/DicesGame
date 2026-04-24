import type { IDiceRuntime, IDiceSelector } from "../../../Dices";
import { IScreenModule } from "../../../Domain/UI/IScreenModule";
import { HierarchicalContext } from "../../../Global/HierarchicalContext";
import { GameplayContextKeys } from "../../GameplayContextKeys";
import { FarkleDiceSelectionEffectRunner } from "./FarkleDiceSelectionEffectRunner";
import { FarkleIntentHandler } from "./FarkleIntentHandler";
import { FarklePresenter } from "./FarklePresenter";
import type { IFarklePresentationPort } from "./IFarklePresentationPort";
import type { IFarkleEffectsView, IFarkleView } from "./IFarkleView";

export class FarkleScreenModule implements IScreenModule<IFarklePresentationPort> {
    private _port: IFarklePresentationPort | null = null;
    private readonly _presenter: FarklePresenter;
    private readonly _intentHandler: FarkleIntentHandler;
    private readonly _diceSelectionEffects: FarkleDiceSelectionEffectRunner;

    constructor(context: HierarchicalContext) {
        const view = context.resolve<IFarkleView & IFarkleEffectsView>(GameplayContextKeys.farkleView);
        const diceSelector = context.resolve<IDiceSelector>(GameplayContextKeys.diceSelector);
        const diceRuntime = context.resolve<IDiceRuntime>(GameplayContextKeys.diceRuntime);

        this._presenter = new FarklePresenter(view);
        this._intentHandler = new FarkleIntentHandler(view, view, this._presenter);
        this._diceSelectionEffects = new FarkleDiceSelectionEffectRunner(diceSelector, diceRuntime);
    }

    public attach(port: IFarklePresentationPort): void {
        if (this._port === port) {
            return;
        }

        this.detach();

        this._port = port;
        this._presenter.bind(port);
        this._intentHandler.bind(port);
        this._diceSelectionEffects.bind(port);
    }

    public detach(): void {
        this._diceSelectionEffects.unbind();
        this._intentHandler.unbind();
        this._presenter.unbind();
        this._port = null;
    }
}
