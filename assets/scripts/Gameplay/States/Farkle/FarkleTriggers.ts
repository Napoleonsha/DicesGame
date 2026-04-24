import { AbstractTrigger } from "../../../StateMachine/Base";
import { FarkleData } from "./FarkleData";


export class FarkleTrigger extends AbstractTrigger<FarkleData> { }
export class ToRoll extends FarkleTrigger { }
export class ToScoreAndRoll extends FarkleTrigger { }
export class ToScoreAndPass extends FarkleTrigger { }
export class ToSelect extends FarkleTrigger { }
export class ToFarkle extends FarkleTrigger { }
export class ToFinalize extends FarkleTrigger { }
export class ToExit extends FarkleTrigger { }
