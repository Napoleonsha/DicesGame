import { RuntimeDice } from "Game/Dices/Data/RuntimeDice";

export interface DiceFactoryRequest {
    diceId: string;
}

export interface IDiceRuntimeFactory {
    createDice(diceId: string): RuntimeDice;
    createDices(requests: ReadonlyArray<DiceFactoryRequest>): RuntimeDice[];
}
