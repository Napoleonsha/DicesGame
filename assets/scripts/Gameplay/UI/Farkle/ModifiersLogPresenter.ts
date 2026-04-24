import { Component, _decorator } from 'cc';
import { InjectableComponentBase } from 'Game/Global/InjectableComponentBase';
import { HierarchicalContext } from 'Game/Global/HierarchicalContext';
import { DiceEffectProcessor } from 'Game/Dices/Effects/DiceEffectProcessor';
import { Logger } from 'Game/Dev/Logger';

const { ccclass } = _decorator;

export interface EffectLogData {
    diceId: string;
    diceName: string;
    scoreDiff: number;
    multDiff: number;
}

export interface ComboLogEventData {
    comboScore: number;
    comboMultiplier: number;
    modifiers: EffectLogData[];
}

@ccclass('ModifiersLogPresenter')
export class ModifiersLogPresenter {
    private diceEffectProcessor: DiceEffectProcessor | null = null;
    
    private displayedDiceIds: Set<string> = new Set<string>();

    public constructor(context: HierarchicalContext) {
        this.diceEffectProcessor = context.resolve(DiceEffectProcessor);
        
        if (this.diceEffectProcessor) {
            this.diceEffectProcessor.onModifiersApplied.on(this.logModifiers, this);
        }
    }

    public clearCache(): void {
        this.displayedDiceIds.clear();
    }

    public onDestroy(): void {
        if (this.diceEffectProcessor) {
            this.diceEffectProcessor.onModifiersApplied.off(this.logModifiers, this);
        }
        this.clearCache();
    }

    private logModifiers(eventData: ComboLogEventData): void {
        const currentIds = new Set<string>();

        for (const data of eventData.modifiers) {
            currentIds.add(data.diceId);

            if (!this.displayedDiceIds.has(data.diceId)) {
                let logMsg = `${data.diceName}:`;

                if (data.scoreDiff !== 0) {
                    logMsg += data.scoreDiff > 0 ? ` +${data.scoreDiff}` : ` ${data.scoreDiff}`;
                }
                
                if (data.multDiff !== 0) {
                    logMsg += data.multDiff > 0 ? ` +${data.multDiff}x` : ` ${data.multDiff}x`;
                }

                logMsg += ` (Combo Score: ${eventData.comboScore})`;
                
                Logger.log(logMsg);
            }
        }

        this.displayedDiceIds = currentIds;
    }
}