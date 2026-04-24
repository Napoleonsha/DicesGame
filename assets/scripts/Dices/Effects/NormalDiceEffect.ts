import { DiceEffect } from "./DiceEffect";
import { EDiceBaseType } from "../Configs/EDiceBaseType";

export class NormalDiceEffect extends DiceEffect {
    constructor() {
        super(EDiceBaseType.NORMAL);
    }
}
