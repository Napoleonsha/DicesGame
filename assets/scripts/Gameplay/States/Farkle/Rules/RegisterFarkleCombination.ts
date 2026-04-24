import { FarkleRulesConfig } from "./FarkleRulesConfig";
import { FarkleCombinationRegistry } from "./FarkleCombinationRegistry";

import {
    SingleOneCombination,
    SingleFiveCombination,
    MultipleOfKindCombination,
    ThreePairsCombination,
    SmallStraightCombination,
    BigStraightCombination,
    TwoTripletsCombination
} from "./FarkleCombinations";

export function RegisterFarkleCombinations(rules: FarkleRulesConfig) {
    const registry = FarkleCombinationRegistry.getInstance();

    registry.clear();

    registry.register(new SmallStraightCombination(rules));
    registry.register(new BigStraightCombination(rules));
    registry.register(new TwoTripletsCombination(rules));
    registry.register(new ThreePairsCombination(rules));
    registry.register(new MultipleOfKindCombination(rules));
    registry.register(new SingleOneCombination(rules));
    registry.register(new SingleFiveCombination(rules));
}