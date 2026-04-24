import { _decorator } from "cc";
import {
    $ANY,
    $EXIT,
    AbstractState,
    BaseStateMachine,
    BaseTransitionData,
} from "../StateMachine/Base";
import { GlobalData } from "./GlobalData";
import { MenuState } from "./States/MenuState";
import { ExitTrigger, OpenGameplayTrigger, OpenGameSessionTrigger, OpenMenuTrigger } from "./GlobalTriggers";
import { IFSMRunner } from "./IFSMRunner";
import { GameSessionState } from "./States/GameSessionState";
import { GameplayState } from "./States/GameplayState";
import { HierarchicalContext } from "./HierarchicalContext";
import { EntryPointState } from "./States/EntryPointState";

export class GlobalLoop implements IFSMRunner<GlobalData> {
    private stateMachine: BaseStateMachine<GlobalData>;
    private context: HierarchicalContext;
    private isRunning: boolean = false;

    async execute(context: HierarchicalContext, parentSignal?: AbortSignal): Promise<GlobalData> {
        if (this.isRunning) {
            return;
        }
        this.isRunning = true;

        this.context = context;

        this.stateMachine = this.prepareStateMachine();
        const result = await this.stateMachine.Execute();

        this.exit(result);
        this.cleanup();
        return result;
    }

    dispose(): void {
        if (this.stateMachine) {
            this.stateMachine.cancel();
            this.stateMachine = undefined;
        }
        this.isRunning = false;
    }

    private cleanup(): void {
        this.isRunning = false;
    }

    private exit(data: GlobalData): void {
        console.log("Exited from GlobalLoop");
    }

    private prepareStateMachine(): BaseStateMachine<GlobalData> {
        const initialData: GlobalData = GlobalData.create({
            context: this.context,
        });

        const states: AbstractState<GlobalData>[] = [
            new EntryPointState(),
            new MenuState(),
            new GameSessionState(),
            new GameplayState(),
        ];
        const transitionData: BaseTransitionData<GlobalData> = BaseTransitionData.FromTable<GlobalData>([
            [$ANY, $EXIT, ExitTrigger],

            [EntryPointState, MenuState, OpenMenuTrigger],
            
            [MenuState, GameSessionState, OpenGameSessionTrigger],
            [GameSessionState, GameplayState, OpenGameplayTrigger],
            [GameSessionState, MenuState, OpenMenuTrigger],
            [GameplayState, GameSessionState, OpenGameSessionTrigger],
        ]);

        return new BaseStateMachine<GlobalData>(states, transitionData, initialData);
    }
}