import { EDiceBaseType } from "../Dices/Configs/EDiceBaseType";
import { EDicePrefixType } from "../Dices/Configs/EDicePrefixType";
import { EDiceSuffixType } from "../Dices/Configs/EDiceSuffixType";
import { DiceItem } from "./Data/DiceItem";
import { DiceDataId } from "./Data/DiceDataId";

export class DiceItemFactory {
    public createDice(
        id: string,
        prefixType: EDicePrefixType,
        baseType: EDiceBaseType,
        suffixType: EDiceSuffixType,
    ): DiceItem {
        return new DiceItem(new DiceDataId(id), prefixType, baseType, suffixType);
    }

    public createBasicDice(id: string): DiceItem {
        return this.createDice(id, EDicePrefixType.NONE, EDiceBaseType.NORMAL, EDiceSuffixType.NONE);
    }
}
