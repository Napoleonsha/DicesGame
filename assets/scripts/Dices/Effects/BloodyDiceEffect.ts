import { DiceEffect } from "./DiceEffect";
import { IAfterRollEffect } from "./Phases/IAfterRollEffect";
import { RolledDice } from "../Data/RolledDice";
import { ScoreResult } from "Game/Gameplay/States/Farkle/Rules/FarkleScoreCalculator";
import { FarkleData } from "Game/Gameplay/States";
import { EDicePrefixType } from "../Configs/EDicePrefixType";
import { GameplayContextKeys } from "Game/Gameplay/GameplayContextKeys";
import { DamageService } from "Game/Gameplay/PlayerAndEnemies/DamageService";

export class BloodyDiceEffect extends DiceEffect implements IAfterRollEffect {

    constructor() {
        super(EDicePrefixType.BLOODY);
    }

    public async afterRoll(
        result: ScoreResult,
        dice: RolledDice,
        index: number,
        data: FarkleData
    ): Promise<void> {

        const damageService: DamageService = data.context.resolve(GameplayContextKeys.damageService);
        await damageService.damage(data.combatant, 5);
    }
}
