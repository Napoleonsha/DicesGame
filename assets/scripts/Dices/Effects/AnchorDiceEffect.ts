import { Logger } from "Game/Dev/Logger";
import { EDiceSuffixType } from "../Configs/EDiceSuffixType";
import { DiceEffect } from "./DiceEffect";
import { IFarkleEffect } from "./Phases/IFarkleEffect";

export class AnchorDiceEffect extends DiceEffect implements IFarkleEffect {
    constructor() {
        super(EDiceSuffixType.ANCHOR);
    }

    onFarkle(score: number): number {
        Logger.log(`ANCHOR EFFECT WORKED`)
        return Math.floor(score * 0.5);
    }
}
