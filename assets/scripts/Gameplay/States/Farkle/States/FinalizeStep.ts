import { AbstractTrigger } from "../../../../StateMachine/Base";
import type { IDiceRuntime, IDiceStorage } from "../../../../Dices";
import { GameplayContextKeys } from "../../../GameplayContextKeys";
import { FarkleData } from "../FarkleData";
import { FarkleStateBase } from "./FarkleStateBase";
import { ToExit } from "../FarkleTriggers";

export class FinalizeStep extends FarkleStateBase {
    private _diceRuntime: IDiceRuntime = null;
    private _diceStorage: IDiceStorage = null;

    protected OnEnter(): void | Promise<void> {
        this._diceRuntime = this.data.context.resolve(GameplayContextKeys.diceRuntime);
        this._diceStorage = this.data.context.resolve(GameplayContextKeys.diceStorage);
    }

    public async Evaluate(abortSignal?: AbortSignal): Promise<AbstractTrigger<FarkleData>> {
        this.destroyHangingRolledDices(this._diceRuntime);
        this._diceStorage.clearStorage();
        this.data.remainingDeckDices = [];
        this.data.clearCollectedCombinations();

        return ToExit;
    }

    protected Finalize(): void | Promise<void> {
        this._diceRuntime = null;
        this._diceStorage = null;
    }
}
