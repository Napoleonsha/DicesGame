import { Prefab, instantiate } from "cc";
import { DiceBaseMeta } from "../Configs/DiceBaseMeta";
import { DiceConfig } from "../Configs/DiceConfig";
import { DicePrefixMeta } from "../Configs/DicePrefixMeta";
import { DiceSuffixMeta } from "../Configs/DiceSuffixMeta";
import { EDiceBaseType } from "../Configs/EDiceBaseType";
import { EDicePrefixType } from "../Configs/EDicePrefixType";
import { EDiceSuffixType } from "../Configs/EDiceSuffixType";
import {
    DiceEffectConstructor,
    DiceEffectsMap,
    EDiceEffectsType,
} from "../Effects/DiceEffectsMap";

interface DiceRuntimeEffectData<TMeta> {
    meta: TMeta | null;
    effectCtor: DiceEffectConstructor;
}

export interface DicePrefixRuntimeData extends DiceRuntimeEffectData<DicePrefixMeta> {
    type: EDicePrefixType;
}

export interface DiceBaseRuntimeData extends DiceRuntimeEffectData<DiceBaseMeta> {
    type: EDiceBaseType;
}

export interface DiceSuffixRuntimeData extends DiceRuntimeEffectData<DiceSuffixMeta> {
    type: EDiceSuffixType;
}

export type DiceGlobalRuntimeData = DicePrefixRuntimeData | DiceBaseRuntimeData | DiceSuffixRuntimeData;

export class DiceProvider {

    private diceBasePrefab: Prefab | null = null;
    private readonly prefixRuntimeLookup = new Map<EDicePrefixType, DicePrefixRuntimeData>();
    private readonly baseRuntimeLookup = new Map<EDiceBaseType, DiceBaseRuntimeData>();
    private readonly suffixRuntimeLookup = new Map<EDiceSuffixType, DiceSuffixRuntimeData>();

    public getDiceBasePrefab(): Prefab | null {
        return this.diceBasePrefab;
    }

    public getPrefixRuntimeByType(type: EDicePrefixType): DicePrefixRuntimeData | null {
        return this.prefixRuntimeLookup.get(type) ?? null;
    }

    public getBaseRuntimeByType(type: EDiceBaseType): DiceBaseRuntimeData | null {
        return this.baseRuntimeLookup.get(type) ?? null;
    }

    public getSuffixRuntimeByType(type: EDiceSuffixType): DiceSuffixRuntimeData | null {
        return this.suffixRuntimeLookup.get(type) ?? null;
    }

    public getDefinedPrefixTypes(): ReadonlyArray<EDicePrefixType> {
        return Array.from(this.prefixRuntimeLookup.keys());
    }

    public getDefinedBaseTypes(): ReadonlyArray<EDiceBaseType> {
        return Array.from(this.baseRuntimeLookup.keys());
    }

    public getDefinedSuffixTypes(): ReadonlyArray<EDiceSuffixType> {
        return Array.from(this.suffixRuntimeLookup.keys());
    }

    public loadConfig(config: Prefab): Promise<void> {
        return new Promise((resolve, reject) => {
            if (!config) {
                reject(new Error("config null"));
                return;
            }

            this.updateDiceMap(config);
            resolve();
        });
    }

    private updateDiceMap(configPrefab: Prefab): void {
        const tempNode = instantiate(configPrefab);
        const diceConfig = tempNode.getComponent(DiceConfig);

        if (!diceConfig) {
            tempNode.destroy();
            throw new Error("DiceConfig component missing");
        }

        this.rebuildBasePrefabLookup(diceConfig);
        this.rebuildEffectsLookup(diceConfig);

        tempNode.destroy();
    }

    private rebuildBasePrefabLookup(diceConfig: DiceConfig): void {
        this.diceBasePrefab = diceConfig.diceBasePrefab ?? null;
        if (!this.diceBasePrefab) {
            throw new Error("DiceConfig should contain diceBasePrefab");
        }
    }

    private rebuildEffectsLookup(diceConfig: DiceConfig): void {
        this.prefixRuntimeLookup.clear();
        this.baseRuntimeLookup.clear();
        this.suffixRuntimeLookup.clear();

        for (const meta of diceConfig.prefixes) {
            this.registerPrefixRuntime(meta.type, meta);
        }

        for (const meta of diceConfig.bases) {
            this.registerBaseRuntime(meta.type, meta);
        }

        for (const meta of diceConfig.suffixes) {
            this.registerSuffixRuntime(meta.type, meta);
        }
    }

    private registerPrefixRuntime(type: EDicePrefixType, meta: DicePrefixMeta): void {
        const effectCtor = this.getEffectConstructor(type);
        const runtimeData: DicePrefixRuntimeData = {
            type,
            meta,
            effectCtor,
        };

        this.prefixRuntimeLookup.set(type, runtimeData);
    }

    private registerBaseRuntime(type: EDiceBaseType, meta: DiceBaseMeta): void {
        const effectCtor = this.getEffectConstructor(type);
        const runtimeData: DiceBaseRuntimeData = {
            type,
            meta,
            effectCtor,
        };

        this.baseRuntimeLookup.set(type, runtimeData);
    }

    private registerSuffixRuntime(type: EDiceSuffixType, meta: DiceSuffixMeta): void {
        const effectCtor = this.getEffectConstructor(type);
        const runtimeData: DiceSuffixRuntimeData = {
            type,
            meta,
            effectCtor,
        };

        this.suffixRuntimeLookup.set(type, runtimeData);
    }

    private getEffectConstructor(type: EDiceEffectsType): DiceEffectConstructor {
        const effectCtor = DiceEffectsMap[type];
        if (!effectCtor) {
            throw new Error(`Effect mapping for '${type}' is missing`);
        }

        return effectCtor;
    }
}
