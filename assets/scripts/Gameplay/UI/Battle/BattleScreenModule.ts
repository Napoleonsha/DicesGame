import { IScreenModule } from "../../../Domain/UI/IScreenModule";
import { HierarchicalContext } from "../../../Global/HierarchicalContext";
import { GameplayContextKeys } from "../../GameplayContextKeys";
import type { IBattleAnimationsController } from "../../Views/IBattleAnimationsController";
import { BattleEffectRunner } from "./BattleEffectRunner";
import { BattlePresenter } from "./BattlePresenter";
import type { IBattlePresentationPort } from "./IBattlePresentationPort";
import type { IBattleEffectsView, IBattleView } from "./IBattleView";

export class BattleScreenModule implements IScreenModule<IBattlePresentationPort> {
    private _port: IBattlePresentationPort | null = null;
    private readonly _presenter: BattlePresenter;
    private readonly _effects: BattleEffectRunner;

    constructor(context: HierarchicalContext) {
        const view = context.resolve<IBattleView & IBattleEffectsView>(GameplayContextKeys.battleHudView);
        const animations: IBattleAnimationsController = context.resolve(GameplayContextKeys.battleAnimationsController);

        this._presenter = new BattlePresenter(view);
        this._effects = new BattleEffectRunner(view, animations);
    }

    public attach(port: IBattlePresentationPort): void {
        if (this._port === port) {
            return;
        }

        this.detach();

        this._port = port;
        this._presenter.bind(port);
        this._effects.bind(port);
    }

    public detach(): void {
        this._effects.unbind();
        this._presenter.unbind();
        this._port = null;
    }
}
