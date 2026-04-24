import { DiceEffect } from "./DiceEffect";
import { INeighbourEffect } from "./Phases/INeighbourEffect";
import { RolledDice } from "../Data/RolledDice";
import { FarkleData } from "Game/Gameplay/States";
import { EDiceSuffixType } from "../Configs/EDiceSuffixType";

export class KrakenDiceEffect extends DiceEffect implements INeighbourEffect {

    constructor() {
        super(EDiceSuffixType.KRAKEN);
    }

    onNeighbours(rolled: RolledDice[], index: number, data: FarkleData): void {

        const dice = rolled[index];

        const result = data.calculator.calculateScore(rolled);
        const participated = result.usedIndexes.indexOf(index) >= 0;

        if (participated) return;

        const candidates: number[] = [];

        if (index > 0 && result.usedIndexes.indexOf(index - 1) === -1) {
            candidates.push(index - 1);
        }

        if (index < rolled.length - 1 && result.usedIndexes.indexOf(index + 1) === -1) {
            candidates.push(index + 1);
        }

        if (candidates.length === 0) return;

        const targetIndex = candidates[Math.floor(Math.random() * candidates.length)];

        rolled[targetIndex].side = 6;
    }
}