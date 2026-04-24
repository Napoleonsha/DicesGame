import { PlayerProfile } from "Game/Player/PlayerProfile";
import { DiceRuntimeId } from "./DiceRuntimeId";
import {
    DiceBaseRuntimeData,
    DicePrefixRuntimeData,
    DiceProvider,
    DiceSuffixRuntimeData,
} from "../Runtime/DiceProvider";
import { DiceItem } from "Game/Player/Data/DiceItem";
import { DiceEffect } from "../Effects/DiceEffect";
import { EDicePrefixType } from "../Configs/EDicePrefixType";
import { EDiceSuffixType } from "../Configs/EDiceSuffixType";

class PrefixWrapper {
    public readonly prefixData: DicePrefixRuntimeData = null;
    public readonly effectInstance: DiceEffect = null;

    constructor(prefixData: DicePrefixRuntimeData) {
        this.prefixData = prefixData;
        if (prefixData) this.effectInstance = new prefixData.effectCtor();
    }
}

class BaseWrapper {
    public readonly baseData: DiceBaseRuntimeData = null;
    public readonly effectInstance: DiceEffect = null;

    constructor(baseData: DiceBaseRuntimeData) {
        this.baseData = baseData;
        if (baseData) this.effectInstance = new baseData.effectCtor();
    }
}

class SuffixWrapper {
    public readonly suffixData: DiceSuffixRuntimeData = null;
    public readonly effectInstance: DiceEffect = null;

    constructor(suffixData: DiceSuffixRuntimeData) {
        this.suffixData = suffixData;
        if (suffixData) this.effectInstance = new suffixData.effectCtor();
    }
}

/**
 * Class that representes runtime dice data to easily access of it meta-data and so on
 */
export class RuntimeDice {
    public readonly runtimeId: DiceRuntimeId;
    private _diceItem: DiceItem;
    private _prefix: PrefixWrapper = null;
    private _base: BaseWrapper = null;
    private _suffix: SuffixWrapper = null;

    public get item(): DiceItem {
        return this._diceItem;
    }

    public get prefix(): DicePrefixRuntimeData {
        return this._prefix.prefixData;
    }

    public get base(): DiceBaseRuntimeData {
        return this._base.baseData;
    }

    public get suffix(): DiceSuffixRuntimeData {
        return this._suffix.suffixData;
    }

    public get prefixEffect(): DiceEffect {
        return this._prefix.effectInstance;
    }

    public get baseEffect(): DiceEffect {
        return this._base.effectInstance;
    }

    public get suffixEffect(): DiceEffect {
        return this._suffix.effectInstance;
    }

    public get hasPrefix() {
        return this._prefix.prefixData !== null;
    }

    public get hasBase() {
        return this._base.baseData !== null;
    }

    public get hasSuffix() {
        return this._suffix.suffixData !== null;
    }

    constructor(id: DiceRuntimeId) {
        this.runtimeId = id;
    }

    public getAllEffects(): DiceEffect[] {
        const effects = [];

        if (this.hasPrefix) effects.push(this.prefixEffect);
        if (this.hasBase) effects.push(this.baseEffect);
        if (this.hasSuffix) effects.push(this.suffixEffect);

        return effects;
    }

    /**
     * Dev only i think
     */
    public getName() {
        let diceName = `${this.item.baseType} dice`;

        if (this.hasPrefix && this.prefix.type !== EDicePrefixType.NONE) {
            diceName = `${this.item.prefixType} ${diceName}`;
        }

        if (this.hasSuffix && this.suffix.type !== EDiceSuffixType.NONE) {
            diceName = `${diceName} ${this.item.suffixType}`;
        }

        return diceName;
    }

    public static create(
        id: DiceRuntimeId,
        inventoryId: string,
        playerProfile: PlayerProfile,
        diceProvider: DiceProvider,
    ): RuntimeDice {
        const dice = new RuntimeDice(id);

        dice._diceItem = playerProfile.getDiceById(inventoryId);
        if (dice._diceItem === null) {
            throw new Error(`Dice '${inventoryId}' is not present in inventory`);
        }

        dice._prefix = new PrefixWrapper(diceProvider.getPrefixRuntimeByType(dice.item.prefixType));
        dice._base = new BaseWrapper(diceProvider.getBaseRuntimeByType(dice.item.baseType));
        dice._suffix = new SuffixWrapper(diceProvider.getSuffixRuntimeByType(dice.item.suffixType));

        return dice;
    }
}
