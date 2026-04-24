import { AbstractTrigger } from "../../../../StateMachine/Base";
import { FarkleData } from "../FarkleData";
import { BeginBattleEvent } from "../FarkleDomainEvents";
import { AwaitRollRequest } from "../FarkleInputRequests";
import { FarkleStateBase } from "./FarkleStateBase";
import { ToRoll } from "../FarkleTriggers";

export class FirstRollState extends FarkleStateBase {
    public async Evaluate(abortSignal?: AbortSignal): Promise<AbstractTrigger<FarkleData>> {
        await this.Emit(BeginBattleEvent, abortSignal ?? this.abortSignal);

        await this.RequestInput(AwaitRollRequest, abortSignal);
        return ToRoll;
    }
}
