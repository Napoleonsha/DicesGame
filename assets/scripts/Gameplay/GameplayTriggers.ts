import { AbstractTrigger } from "../StateMachine/Base";
import { GameplayData } from "./GameplayData";

export class ToBeginTurn extends AbstractTrigger<GameplayData> { }
export class ToFarkleLoop extends AbstractTrigger<GameplayData> { }
export class ToEndTurn extends AbstractTrigger<GameplayData> { }
export class ToExit extends AbstractTrigger<GameplayData> { }
