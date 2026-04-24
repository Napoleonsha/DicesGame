import type { BattleViewModel } from "./BattleViewModel";
import type { EBattleSide } from "./BattleViewModel";

export interface IBattleView {
    render(model: BattleViewModel): void;
}

export interface IBattleEffectsView {
    showDamagePopup(targetSide: EBattleSide, damage: number): void;
}
