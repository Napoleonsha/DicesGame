import { log } from "cc";
import {
    AbstractState,
    BaseStateMachine,
    BaseTransitionData,
} from "../StateMachine/Base";
import { IFSMRunner } from "../Global/IFSMRunner";
import { MenuData } from "./MenuData";
import { HierarchicalContext } from "../Global/HierarchicalContext";

export class MenuLoop implements IFSMRunner<MenuData> {
    private stateMachine: BaseStateMachine<MenuData>;

    async execute(context: HierarchicalContext, parentSignal?: AbortSignal) : Promise<MenuData> {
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

    private exit(data: MenuData): void {
        log("Exited from MenuLoop");
    }

    private prepareStateMachine(context: HierarchicalContext): BaseStateMachine<MenuData> {
        const initialData: MenuData = MenuData.create({
            context: context,
        });

        const states: AbstractState<MenuData>[] = [
        ];

        const transitionData = BaseTransitionData.FromTable<MenuData>([

        ]);

        return new BaseStateMachine<MenuData>(states, transitionData, initialData);
    }
}