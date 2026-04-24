import { RequestSubscription } from "../../../Domain";
import type { IBindableToPort } from "../../../Domain/IBindableToPort";
import type { IDiceRuntime, IDiceSelector, RolledDice } from "../../../Dices";
import { UpdateDiceSelectionAction } from "../../States/Farkle/FarkleInputActions";
import { SelectDicesRequest } from "../../States/Farkle/FarkleInputRequests";
import type { IFarklePresentationPort } from "./IFarklePresentationPort";

export class FarkleDiceSelectionEffectRunner implements IBindableToPort<IFarklePresentationPort> {
    private readonly _diceSelector: IDiceSelector;
    private readonly _diceRuntime: IDiceRuntime;
    private readonly _request = new RequestSubscription(
        SelectDicesRequest,
        (request) => this.activateSelection(request.data.rolled),
        () => this.deactivateSelection([]),
    );
    private _port: IFarklePresentationPort | null = null;
    private _selectionActive = false;
    private _controlledDices: RolledDice[] = [];

    public constructor(diceSelector: IDiceSelector, diceRuntime: IDiceRuntime) {
        this._diceSelector = diceSelector;
        this._diceRuntime = diceRuntime;
    }

    public bind(port: IFarklePresentationPort): void {
        this.unbind();
        this._port = port;
        this._diceSelector.diceSelected.on(this.handleDiceSelectionChanged, this);
        this._diceSelector.diceDeselected.on(this.handleDiceSelectionChanged, this);
        this._request.bind(this._port.inputRequests);
    }

    public unbind(): void {
        this._request.unbind();
        this._diceSelector.diceSelected.off(this.handleDiceSelectionChanged, this);
        this._diceSelector.diceDeselected.off(this.handleDiceSelectionChanged, this);
        this.deactivateSelection([]);
        this._port = null;
    }

    private handleDiceSelectionChanged(): void {
        if (!this._selectionActive) {
            return;
        }

        this._request.respond(new UpdateDiceSelectionAction(Array.from(this._diceSelector.selectedDiceIds)));
    }

    private activateSelection(rolledDices: RolledDice[]): void {
        if (this._selectionActive) {
            return;
        }

        this._selectionActive = true;
        this._controlledDices = rolledDices;
        this.setDicesSelectable(this._controlledDices, true);
        this._diceSelector.enable();
    }

    private deactivateSelection(rolledDices: RolledDice[]): void {
        const controlledDices = rolledDices.length > 0 ? rolledDices : this._controlledDices;
        this._selectionActive = false;
        this._diceSelector.disable();
        this.setDicesSelectable(controlledDices, false);
        this._controlledDices = [];
    }

    private setDicesSelectable(rolledDices: RolledDice[], enabled: boolean): void {
        this._diceRuntime.setSelectable(
            rolledDices.map((rolledDice) => rolledDice.dice.runtimeId),
            enabled,
        );
    }
}
