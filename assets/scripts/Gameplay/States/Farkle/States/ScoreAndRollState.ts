import { AbstractTrigger } from "../../../../StateMachine/Base";
import { FarkleData } from "../FarkleData";
import { ScoreAndRollEvent } from "../FarkleDomainEvents";
import { FarkleStateBase } from "./FarkleStateBase";
import { ToRoll } from "../FarkleTriggers";

export class ScoreAndRollState extends FarkleStateBase {
    public async Evaluate(): Promise<AbstractTrigger<FarkleData>> {
        const lastCombination = this.data.getLastCollectedCombination();
        this.data.currentScore = lastCombination?.totalScore ?? 0;
        this.data.bankScore();

        await this.Emit(ScoreAndRollEvent, this.abortSignal);

        return ToRoll;
    }
}
