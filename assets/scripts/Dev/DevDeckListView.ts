import { _decorator, Button, RichText } from "cc";
import { EDicePrefixType } from "Game/Dices/Configs/EDicePrefixType";
import { EDiceSuffixType } from "Game/Dices/Configs/EDiceSuffixType";
import { DiceProvider } from "Game/Dices/Runtime/DiceProvider";
import { HierarchicalContext } from "Game/Global/HierarchicalContext";
import { InjectableComponentBase } from "Game/Global/InjectableComponentBase";
import { DiceItem } from "Game/Player/Data/DiceItem";
import { DiceItemFactory } from "Game/Player/DiceItemFactory";
import { PlayerProfile } from "Game/Player/PlayerProfile";
const { ccclass, property } = _decorator;

@ccclass("DevDeckListView")
export class DevDeckListView extends InjectableComponentBase {
    @property(RichText)
    private deckList: RichText = null;

    @property(Button)
    private randomizeButton: Button = null;

    private readonly _diceItemFactory = new DiceItemFactory();
    private _playerProfile: PlayerProfile = null;
    private _diceProvider: DiceProvider = null;

    public inject(context: HierarchicalContext) {
        this._playerProfile = context.resolve(PlayerProfile);
        this._diceProvider = context.resolve(DiceProvider);
        this.refreshDeckList();
    }

    protected onLoad(): void {
        this.randomizeButton.node.on(Button.EventType.CLICK, this.randomizeClicked, this);
    }

    protected onDestroy(): void {
        if (this.randomizeButton.isValid) {
            this.randomizeButton.node.off(Button.EventType.CLICK, this.randomizeClicked, this);
        }
    }

    private randomizeClicked(): void {
        if (this._playerProfile === null || this._diceProvider === null) {
            return;
        }

        const prefixTypes = this._diceProvider.getDefinedPrefixTypes();
        const baseTypes = this._diceProvider.getDefinedBaseTypes();
        const suffixTypes = this._diceProvider.getDefinedSuffixTypes();
        if (prefixTypes.length === 0 || baseTypes.length === 0 || suffixTypes.length === 0) {
            this.deckList.string = "";
            return;
        }

        const randomDices = PlayerProfile.createStarterDiceIds().map((diceId) =>
            this._diceItemFactory.createDice(
                diceId,
                this.pickRandom(prefixTypes),
                this.pickRandom(baseTypes),
                this.pickRandom(suffixTypes),
            ),
        );

        this._playerProfile.replaceDiceLoadout(randomDices);
        this.refreshDeckList();
    }

    private formatDiceName(dice: DiceItem): string {
        let diceName = `${dice.baseType} dice`;
        if (dice.prefixType !== EDicePrefixType.NONE) {
            diceName = `${dice.prefixType} ${diceName}`;
        }

        if (dice.suffixType !== EDiceSuffixType.NONE) {
            diceName = `${diceName} ${dice.suffixType}`;
        }

        return diceName;
    }

    private pickRandom<TValue>(values: ReadonlyArray<TValue>): TValue {
        return values[Math.floor(Math.random() * values.length)];
    }

    private refreshDeckList(): void {
        if (this._playerProfile === null) {
            this.deckList.string = "";
            return;
        }

        const deckInfo = this._playerProfile.deck
            .getAllDices()
            .map((deckEntry) => this._playerProfile.getDiceById(deckEntry.diceId))
            .filter((dice): dice is DiceItem => dice !== null)
            .map((dice) => this.formatDiceName(dice))
            .join("\n");

        this.deckList.string = `YOUR DECK\n${deckInfo}`;
    }
}
