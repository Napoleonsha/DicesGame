import { AbstractTrigger } from "../StateMachine/Base";
import { MenuData } from "./MenuData";

export class ExitTrigger extends AbstractTrigger<MenuData> {}
export class ToGameSessionTrigger extends AbstractTrigger<MenuData> {}