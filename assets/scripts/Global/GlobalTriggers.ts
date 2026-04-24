import { AbstractTrigger } from "../StateMachine/Base";
import { GlobalData } from "./GlobalData";

export class GlobalTriggerBase extends AbstractTrigger<GlobalData> {}

export class OpenMenuTrigger extends GlobalTriggerBase {}
export class OpenGameSessionTrigger extends GlobalTriggerBase {}
export class OpenGameplayTrigger extends GlobalTriggerBase {}
export class ExitTrigger extends GlobalTriggerBase {}