import { log } from "cc";
import { DiceEffectProcessor } from "Game/Dices/Effects/DiceEffectProcessor";
import { DamageService } from "Game/Gameplay/PlayerAndEnemies/DamageService";
import { DomainBus, type DomainPort } from "../Domain";
import { HierarchicalContext } from "../Global/HierarchicalContext";
import { IFSMRunner } from "../Global/IFSMRunner";
import { PlayerProfile } from "../Player/PlayerProfile";
import { BattleDomainPortKey, BattleStateMachine } from "./BattleStateMachine";
import { GameplayContextKeys } from "./GameplayContextKeys";
import { BattleDeckDie, GameplayData } from "./GameplayData";
import type { FarkleData } from "./States/Farkle/FarkleData";
import type { FarkleDomainEvent } from "./States/Farkle/FarkleDomainEvents";
import type { FarkleInputRequest } from "./States/Farkle/FarkleInputRequests";
import { FarkleDomainPortKey } from "./States/Farkle/FarkleStateMachine";
import { BattleScreenModule } from "./UI/Battle/BattleScreenModule";
import { FarkleScreenModule } from "./UI/Farkle/FarkleScreenModule";
import { ModifiersLogPresenter } from "./UI/Farkle/ModifiersLogPresenter";

export class GameplayLoop implements IFSMRunner<GameplayData> {
    private stateMachine: BattleStateMachine = null;
    private domainBus: DomainBus = null;
    private _battleScreen: BattleScreenModule | null = null;
    private _farkleScreen: FarkleScreenModule | null = null;

    public async execute(context: HierarchicalContext, parentSignal?: AbortSignal): Promise<GameplayData> {
        const gameplayContext = context.createChild();
        gameplayContext.register(GameplayContextKeys.effectProcessor, new DiceEffectProcessor(context));
        gameplayContext.register(GameplayContextKeys.modifiersLogPresenter, new ModifiersLogPresenter(context));
        gameplayContext.register(GameplayContextKeys.damageService, new DamageService());

        const battleDeck = this.createBattleDeckSnapshot(gameplayContext);
        gameplayContext.register(GameplayContextKeys.battleDeck, battleDeck);

        this.domainBus = new DomainBus();
        this.stateMachine = new BattleStateMachine(gameplayContext, battleDeck, this.domainBus, parentSignal);

        const battlePort = this.domainBus.getPort(BattleDomainPortKey);

        this._battleScreen = new BattleScreenModule(gameplayContext);
        this._battleScreen.attach(battlePort);

        this._farkleScreen = new FarkleScreenModule(gameplayContext);

        this.domainBus.portRegistered.on(FarkleDomainPortKey, this.handleFarklePortRegistered, this);
        this.domainBus.portUnregistered.on(FarkleDomainPortKey, this.handleFarklePortUnregistered, this);

        const activeFarklePort = this.domainBus.tryGetPort(FarkleDomainPortKey);
        if (activeFarklePort) {
            this.handleFarklePortRegistered(activeFarklePort);
        }

        try {
            const result = await this.stateMachine.Execute();
            return result;
        } catch (err) {
            log(err);
            return null;
        } finally {
            this.detachDomainBusListeners();
            this.detachScreens();
            gameplayContext.destroy();
            this.stateMachine = null;
            this.domainBus = null;
        }
    }

    public dispose(): void {
        const stateMachine = this.stateMachine;
        this.detachDomainBusListeners();
        this.detachScreens();
        this.stateMachine = null;
        this.domainBus = null;
        stateMachine?.cancel();
    }

    private handleFarklePortRegistered(port: DomainPort<FarkleData, FarkleDomainEvent, FarkleInputRequest>): void {
        this._farkleScreen?.attach(port);
    }

    private handleFarklePortUnregistered(_port: DomainPort<FarkleData, FarkleDomainEvent, FarkleInputRequest>): void {
        this._farkleScreen?.detach();
    }

    private detachDomainBusListeners(): void {
        this.domainBus?.portRegistered.off(FarkleDomainPortKey, this.handleFarklePortRegistered, this);
        this.domainBus?.portUnregistered.off(FarkleDomainPortKey, this.handleFarklePortUnregistered, this);
    }

    private detachScreens(): void {
        this._farkleScreen?.detach();
        this._farkleScreen = null;
        this._battleScreen?.detach();
        this._battleScreen = null;
    }

    private createBattleDeckSnapshot(context: HierarchicalContext): ReadonlyArray<BattleDeckDie> {
        const profile = context.resolve(PlayerProfile) ?? null;
        if (profile === null) {
            return this.createDefaultBattleDeckSnapshot();
        }

        return this.createProfileDeckSnapshot(profile);
    }

    private createProfileDeckSnapshot(profile: PlayerProfile): ReadonlyArray<BattleDeckDie> {
        profile.ensureDiceDeckIntegrity();
        let deck = profile.deck.getAllDices();
        if (deck.length === 0) {
            profile.ensureDiceDeckIntegrity();
            deck = profile.deck.getAllDices();
        }

        return deck.map((item) => ({
            slotId: item.slotId,
            diceId: item.diceId,
        }));
    }

    // Fallback for opening gameplay scene directly outside entry-point flow.
    private createDefaultBattleDeckSnapshot(): ReadonlyArray<BattleDeckDie> {
        return PlayerProfile.createStarterDiceIds().map((diceId, index) => ({
            slotId: `battle-default-slot-${index}`,
            diceId,
        }));
    }
}
