import { DiceEffect } from "./DiceEffect";
import { INeighbourEffect } from "./Phases/INeighbourEffect";
import { RolledDice } from "../Data/RolledDice";
import { FarkleData } from "Game/Gameplay/States";
import { EDiceSuffixType } from "../Configs/EDiceSuffixType";

export class TwinsDiceEffect extends DiceEffect implements INeighbourEffect {

    constructor() {
        super(EDiceSuffixType.TWINS);
    }

    onNeighbours(rolled: RolledDice[], index: number): void {

        if (rolled.length <= 1) return;

        const neighbours = [];

        if (index > 0) neighbours.push(rolled[index - 1]);
        if (index < rolled.length - 1) neighbours.push(rolled[index + 1]);

        if (neighbours.length === 0) return;

        const target = neighbours[Math.floor(Math.random() * neighbours.length)];

        rolled[index].side = target.side;
    }
}