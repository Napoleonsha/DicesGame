import { EDiceBaseType } from "../Configs/EDiceBaseType";
import { EDicePrefixType } from "../Configs/EDicePrefixType";
import { EDiceSuffixType } from "../Configs/EDiceSuffixType";
import { DiceEffect } from "./DiceEffect";

import { AnchorDiceEffect } from "./AnchorDiceEffect";
import { BloodyDiceEffect } from "./BloodyDiceEffect";
import { CarpenterDiceEffect } from "./CarpenterDiceEffect";
import { CompassDiceEffect } from "./CompassDiceEffect";
import { CrookedDiceEffect } from "./CrookedDiceEffect";
import { DemonicDiceEffect } from "./DemonicDiceEffect";
import { EvenDiceEffect } from "./EvenDiceEffect";
import { GoldenDiceEffect } from "./GoldenDiceEffect";
import { GunnerDiceEffect } from "./GunnerDiceEffect";
import { KrakenDiceEffect } from "./KrakenDiceEffect";
import { LeadDiceEffect } from "./LeadDiceEffect";
import { LoaDiceEffect } from "./LoaDiceEffect";
import { NavigatorDiceEffect } from "./NavigatorDiceEffect";
import { NormalDiceEffect } from "./NormalDiceEffect";
import { OddDiceEffect } from "./OddDiceEffect";
import { ParrotDiceEffect } from "./ParrotDiceEffect";
import { PlagueDiceEffect } from "./PlagueDiceEffect";
import { RubyDiceEffect } from "./RubyDiceEffect";
import { TwinsDiceEffect } from "./TwinsDiceEffect";

export type EDiceEffectsType = EDicePrefixType | EDiceBaseType | EDiceSuffixType;
export type DiceEffectConstructor<T extends DiceEffect = DiceEffect> = new () => T;

class EmptyPrefixDiceEffect extends DiceEffect {
    constructor() {
        super(EDicePrefixType.NONE);
    }
}

class EmptySuffixDiceEffect extends DiceEffect {
    constructor() {
        super(EDiceSuffixType.NONE);
    }
}

export const DiceEffectsMap: Record<EDiceEffectsType, DiceEffectConstructor> = {

    [EDicePrefixType.NONE]: EmptyPrefixDiceEffect,
    [EDicePrefixType.EVEN]: EvenDiceEffect,
    [EDicePrefixType.ODD]: OddDiceEffect,
    [EDicePrefixType.CROOKED]: CrookedDiceEffect,
    [EDicePrefixType.DEMONIC]: DemonicDiceEffect,
    [EDicePrefixType.BLOODY]: BloodyDiceEffect,
    [EDicePrefixType.PLAGUE]: PlagueDiceEffect,

    [EDiceBaseType.NORMAL]: NormalDiceEffect,
    [EDiceBaseType.GOLDEN]: GoldenDiceEffect,
    [EDiceBaseType.RUBY]: RubyDiceEffect,
    [EDiceBaseType.LEAD]: LeadDiceEffect,
    [EDiceBaseType.LOA]: LoaDiceEffect,

    [EDiceSuffixType.NONE]: EmptySuffixDiceEffect,
    [EDiceSuffixType.COMPASS]: CompassDiceEffect,
    [EDiceSuffixType.ANCHOR]: AnchorDiceEffect,
    [EDiceSuffixType.NAVIGATOR]: NavigatorDiceEffect,
    [EDiceSuffixType.GUNNER]: GunnerDiceEffect,
    [EDiceSuffixType.PARROT]: ParrotDiceEffect,
    [EDiceSuffixType.CARPENTER]: CarpenterDiceEffect,
    [EDiceSuffixType.TWINS]: TwinsDiceEffect,
    [EDiceSuffixType.KRAKEN]: KrakenDiceEffect,
};
