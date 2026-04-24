import { RolledDice } from "../../Data/RolledDice";
import { FarkleData } from "Game/Gameplay/States";

export interface INeighbourEffect {
    onNeighbours(
        rolled: RolledDice[],
        index: number,
        data: FarkleData
    ): void;
}