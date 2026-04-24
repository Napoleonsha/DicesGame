import { AbstractTrigger } from "../../../../StateMachine/Base";
import { FarkleData } from "../FarkleData";
import { FarkleEvent } from "../FarkleDomainEvents";
import { FarklePopupContinueAction, FarklePopupRerollAction } from "../FarkleInputActions";
import { AwaitFarkleDecisionRequest } from "../FarkleInputRequests";
import { ToFinalize, ToRoll } from "../FarkleTriggers";
import { FarkleStateBase } from "./FarkleStateBase";
import { Logger } from "Game/Dev/Logger";
import { GameplayContextKeys } from "Game/Gameplay/GameplayContextKeys";
import { DiceEffectProcessor } from "Game/Dices/Effects/DiceEffectProcessor";

export class FarkleState extends FarkleStateBase {
    public async Evaluate(abortSignal?: AbortSignal): Promise<AbstractTrigger<FarkleData>> {
        await this.Emit(FarkleEvent, abortSignal ?? this.abortSignal);

        const trigger = await this.ProcessInput(
            AwaitFarkleDecisionRequest,
            (action, resolve) => {
                if (action instanceof FarklePopupRerollAction) {
                    resolve(ToRoll);
                    return;
                }

                if (action instanceof FarklePopupContinueAction) {
                    const effectsProcessor: DiceEffectProcessor = this.data.context.resolve(
                        GameplayContextKeys.effectProcessor,
                    );
                    let savedScore = effectsProcessor.processOnFarkle(
                        this.data.totalScore,
                        this.data.rolled,
                        this.data,
                    );
                    // TODO come up with something better
                    savedScore = savedScore === this.data.totalScore ? 0 : savedScore;

                    if (savedScore === 0) {
                        this.data.result.endWithFarkle = true;
                        this.data.handleFarkle();
                    } else {
                        this.data.currentScore = 0;
                        this.data.result.totalScore = savedScore;
                    }

                    Logger.log(`FINAL SCORE: ${this.data.result.totalScore}`);

                    resolve(ToFinalize);
                }
            },
            abortSignal,
        );

        return trigger;
    }
}
