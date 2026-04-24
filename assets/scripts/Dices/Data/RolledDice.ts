import { RuntimeDice } from "./RuntimeDice";

export class RolledDice {
    public readonly dice: RuntimeDice;
    public side: number; 

    constructor(dice: RuntimeDice, side: number) {
        this.dice = dice;
        this.side = side;
    }
}
