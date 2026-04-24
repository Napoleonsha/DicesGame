import type { IReadonlyEvent } from "../../../CustomEvent";
import type { FarkleIntent } from "./FarkleIntent";
import type { FarkleViewModel } from "./FarkleViewModel";

export interface IFarkleView {
    get intents(): IReadonlyEvent<[FarkleIntent]>;
    render(model: FarkleViewModel): void;
}

export interface IFarkleEffectsView {
    playScoreFly(score: number): Promise<void>;
}
