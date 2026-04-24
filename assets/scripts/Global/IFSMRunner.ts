import { HierarchicalContext } from "./HierarchicalContext";

export interface IFSMRunner<TData = void> {
    execute(context: HierarchicalContext, parentSignal?: AbortSignal): Promise<TData>;
    
    dispose(): void;
}