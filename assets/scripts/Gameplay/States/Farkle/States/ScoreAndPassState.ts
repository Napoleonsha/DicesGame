import { AbstractTrigger } from "../../../../StateMachine/Base";
import type { IDiceStorage } from "../../../../Dices";
import { GameplayContextKeys } from "../../../GameplayContextKeys";
import { FarkleData } from "../FarkleData";
import { ScoreAndPassEvent } from "../FarkleDomainEvents";
import { FarkleStateBase } from "./FarkleStateBase";
import { ToFinalize } from "../FarkleTriggers";

export class ScoreAndPassState extends FarkleStateBase {
    private _diceStorage: IDiceStorage = null;

    protected OnEnter(): void | Promise<void> {
        this._diceStorage = this.data.context.resolve(GameplayContextKeys.diceStorage);
    }

    public async Evaluate(): Promise<AbstractTrigger<FarkleData>> {
        const lastCombination = this.data.getLastCollectedCombination();
        this.data.currentScore = lastCombination?.totalScore ?? 0;
        this.data.bankScore();

        this._diceStorage.clearStorage();

        this.data.result.endWithFarkle = false;
        this.data.result.totalScore = this.data.totalScore;

        await this.Emit(ScoreAndPassEvent, this.abortSignal);

        return ToFinalize;
    }

    protected Finalize(): void | Promise<void> {
        this._diceStorage = null;
    }
}
