import { log } from "cc";
import { GameSessionData } from "./GameSessionData";
import {
    AbstractState,
    BaseStateMachine,
    BaseTransitionData,
} from "../StateMachine/Base";
import { IFSMRunner } from "../Global/IFSMRunner";
import { HierarchicalContext } from "../Global/HierarchicalContext";

export class GameSessionLoop implements IFSMRunner<GameSessionData> {
    private stateMachine: BaseStateMachine<GameSessionData>;

    async execute(context: HierarchicalContext, parentSignal?: AbortSignal) : Promise<GameSessionData> {
        this.stateMachine = this.prepareStateMachine(context);

        const result = await this.stateMachine.Execute();

        this.exit(result);
        
        return result;
    }
    
    dispose(): void {
        if (this.stateMachine) {
            this.stateMachine.cancel();
            this.stateMachine = null;
        }
    }

    private exit(data: GameSessionData): void {
        log("Exited from GameSessionLoop");
    }

    private prepareStateMachine(context: HierarchicalContext): BaseStateMachine<GameSessionData> {
        const initialData: GameSessionData = GameSessionData.create({
            context: context,
        });

        const states: AbstractState<GameSessionData>[] = [
        ];

        const transitionData = BaseTransitionData.FromTable<GameSessionData>([

        ]);

        return new BaseStateMachine<GameSessionData>(states, transitionData, initialData);
    }
}