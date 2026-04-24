import { log } from "cc";
import { AbstractTrigger } from "../../../StateMachine/Base";
import { GameplayData } from "../../GameplayData";
import { ToEndTurn } from "../../GameplayTriggers";
import { BattleStateBase } from "../BattleStateBase";
import { FarkleStateMachine } from "./FarkleStateMachine";

export class FarkleLoopState extends BattleStateBase {
    private stateMachine: FarkleStateMachine = null;

    public constructor() {
        super();
    }

    protected OnEnter(): void | Promise<void> {
        this.stateMachine = new FarkleStateMachine(this.data, this.domainBus, this.abortSignal);

        log("Enter to Farkle Loop State");
    }

    public async Evaluate(): Promise<AbstractTrigger<GameplayData>> {
        const data = await this.stateMachine.Execute();
        this.data.result = data.result;
        return ToEndTurn;
    }

    protected OnExit(): void | Promise<void> {
        log("Exit from Farkle Loop State");
    }

    protected Finalize(): void | Promise<void> {
        this.stateMachine = null;
    }
}
