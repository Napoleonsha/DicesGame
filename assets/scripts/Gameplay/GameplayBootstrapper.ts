import { _decorator } from "cc";
import { DiceRollPlayer, DiceSceneRuntime, DiceSelector } from "../Dices";
import { GameplayContextKeys } from "./GameplayContextKeys";
import { GameplayData } from "./GameplayData";
import { BaseSceneBootstrapper } from "../Global/BaseSceneBootstrapper";
import { GameplayLoop } from "./GameplayLoop";
import { BattleView } from "./Views/BattleView";
import { DiceStorage } from "../Dices/Runtime/DiceStorage";
import { EGlobalScene } from "../Global/Constants/EGlobalScene";
import { IReadonlyEvent } from "../CustomEvent";
import { GameplayNavigationView } from "./Views/GameplayNavigationView";
import { FarkleView } from "./Views/FarkleView";
import { DamageConfig } from "./States/DamageConfig";
import { DamageResolver } from "./States/DamageResolver";
import { BattleAnimationsController } from "./Views/BattleAnimationsController";
import { HierarchicalContext } from "../Global/HierarchicalContext";

const { ccclass, property } = _decorator;

@ccclass("GameplayBootstrapper")
export class GameplayBootstrapper extends BaseSceneBootstrapper<GameplayLoop, GameplayData> {
    @property(DiceRollPlayer)
    private diceRollPlayer: DiceRollPlayer = null;

    @property(DiceSelector)
    private diceSelector: DiceSelector = null;

    @property(DiceStorage)
    private diceStorage: DiceStorage = null;

    @property(DiceSceneRuntime)
    private diceSceneRuntime: DiceSceneRuntime = null;

    @property(BattleView)
    private battleHudView: BattleView = null;

    @property(FarkleView)
    private farkleView: FarkleView = null;

    @property(GameplayNavigationView)
    private gameplayNavigationView: GameplayNavigationView = null;

    @property(BattleAnimationsController)
    private battleAnimationsController: BattleAnimationsController = null;

    @property(DamageConfig)
    private damageConfig: DamageConfig = null;

    protected onLoad(): void {
        DamageResolver.initialize(this.damageConfig);
    }

    protected createFSM(context: HierarchicalContext): GameplayLoop {
        const battleLoop = new GameplayLoop();
        battleLoop.execute(context);
        return battleLoop;
    }

    protected initContext(context: HierarchicalContext): void {
        this.registerContextDependencies(context);
        this.diceRollPlayer.diceFactory.initializeContext(context);
    }

    protected getNavigationEvent(): IReadonlyEvent<[EGlobalScene]> | null {
        return this.gameplayNavigationView?.onSetSceneClicked ?? null;
    }

    private registerContextDependencies(context: HierarchicalContext): void {
        context.register(GameplayContextKeys.diceFactory, this.diceRollPlayer.diceFactory);
        context.register(GameplayContextKeys.diceRoller, this.diceRollPlayer);
        context.register(GameplayContextKeys.diceRuntime, this.diceSceneRuntime);
        context.register(GameplayContextKeys.diceStorage, this.diceStorage);
        context.register(GameplayContextKeys.diceSelector, this.diceSelector);
        context.register(GameplayContextKeys.battleHudView, this.battleHudView);
        context.register(GameplayContextKeys.farkleView, this.farkleView);
        context.register(GameplayContextKeys.battleAnimationsController, this.battleAnimationsController);
    }
}
