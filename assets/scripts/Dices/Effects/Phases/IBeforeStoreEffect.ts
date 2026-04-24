import { Combo } from "../../Data/Combo";
import { FarkleData } from "Game/Gameplay/States";
import { RolledDice } from "../../Data/RolledDice";

export interface IBeforeStoreEffect {
    beforeStore(
        combo: Combo,
        rolledDices: ReadonlyArray<RolledDice>,
        data: FarkleData
    ): void;
}