import { AbstractTrigger } from "../StateMachine/Base";
import { GameSessionData } from "./GameSessionData";

export class ExitTrigger extends AbstractTrigger<GameSessionData> {}
export class ToGameplayTrigger extends AbstractTrigger<GameSessionData> {}
export class ToMenuTrigger extends AbstractTrigger<GameSessionData> {}