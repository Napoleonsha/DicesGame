import { AbstractState } from "../Base/AbstractState";
import { AbstractStateMachineData } from "../Base/AbstractStateMachineData";

 export function validateStates<T extends AbstractStateMachineData, T1, T2>(
        states: AbstractState<T>[],
        transitions: Map<T1, Map<T2, T1 | undefined>>
    ): void {
        if (!states || states.length === 0) {
            throw new Error("States array cannot be empty");
        }

        const stateIds = new Set<T1>();
        for (const state of states) {
            const stateId = state.id;
            if (stateId === undefined || stateId === null) {
                throw new Error(`State ${state.constructor.name} has undefined or null id`);
            }
            if (stateIds.has(stateId)) {
                throw new Error(`Duplicate state id: ${stateId} in state ${state.constructor.name}`);
            }
            stateIds.add(stateId);
        }

        const transitionStateIds = new Set<T1>();
        transitions.forEach((_, stateId) => {
            transitionStateIds.add(stateId);
        });
        transitions.forEach((actionMap) => {
            actionMap.forEach((nextStateId) => {
                if (nextStateId !== undefined) {
                    transitionStateIds.add(nextStateId);
                }
            });
        });

        for (const transitionId of transitionStateIds) {
            if (!stateIds.has(transitionId)) {
                throw new Error(
                    `Transition references state id ${transitionId} that is not present in states array`
                );
            }
        }

        const unusedStates = Array.from(stateIds).filter(id => !transitionStateIds.has(id));
        if (unusedStates.length > 0 && transitionStateIds.size > 0) {
            console.warn(
                `Warning: States with ids ${unusedStates.join(', ')} are not referenced in transitions`
            );
        }
    }