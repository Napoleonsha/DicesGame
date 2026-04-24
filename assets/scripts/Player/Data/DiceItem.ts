import { EDiceBaseType } from "../../Dices/Configs/EDiceBaseType";
import { EDicePrefixType } from "../../Dices/Configs/EDicePrefixType";
import { EDiceSuffixType } from "../../Dices/Configs/EDiceSuffixType";
import { DiceDataId } from "./DiceDataId";

export class DiceItem {
    public readonly id: DiceDataId;
    public readonly prefixType: EDicePrefixType;
    public readonly baseType: EDiceBaseType;
    public readonly suffixType: EDiceSuffixType;

    constructor(
        id: DiceDataId,
        prefixType: EDicePrefixType,
        baseType: EDiceBaseType,
        suffixType: EDiceSuffixType,
    ) {
        this.id = id;
        this.prefixType = prefixType;
        this.baseType = baseType;
        this.suffixType = suffixType;
    }

    public clone(): DiceItem {
        return new DiceItem(this.id, this.prefixType, this.baseType, this.suffixType);
    }

    public static tryParse(raw: unknown): DiceItem | null {
        if (!raw || typeof raw !== "object") {
            return null;
        }

        const candidate = raw as {
            id?: unknown;
            prefixType?: unknown;
            baseType?: unknown;
            suffixType?: unknown;
        };

        const id = DiceDataId.tryParse(candidate.id);
        if (id === null) {
            return null;
        }

        if (!DiceItem.isEnumValue(EDicePrefixType, candidate.prefixType)) {
            return null;
        }

        if (!DiceItem.isEnumValue(EDiceBaseType, candidate.baseType)) {
            return null;
        }

        if (!DiceItem.isEnumValue(EDiceSuffixType, candidate.suffixType)) {
            return null;
        }

        return new DiceItem(id, candidate.prefixType, candidate.baseType, candidate.suffixType);
    }

    private static isEnumValue<TEnum extends Record<string, string>>(
        enumObj: TEnum,
        value: unknown,
    ): value is TEnum[keyof TEnum] {
        if (typeof value !== "string") {
            return false;
        }

        for (const enumKey in enumObj) {
            if (enumObj[enumKey] === value) {
                return true;
            }
        }

        return false;
    }
}
