import { AbstractStateMachineData } from "./AbstractStateMachineData";
import { AbstractTrigger } from "./AbstractTrigger";

export abstract class AbstractState<T extends AbstractStateMachineData> {
    private _abortController: AbortController;
    id: any;
    protected get abortSignal(): AbortSignal {
        return this._abortController.signal;
    }

    protected data: T;

    public async Enter(data: T, abortSignal?: AbortSignal): Promise<void> {
        this.data = data;
        this._abortController = new AbortController();
        if (abortSignal) {
            if (abortSignal.aborted) {
                this._abortController.abort();
            } else {
                abortSignal.addEventListener("abort", () => this._abortController.abort());
            }
        }
        await this.OnEnter(this._abortController.signal);
    }

    public async Exit(): Promise<T> {
        this._abortController.abort();
        await this.OnExit(this._abortController.signal);
        return this.data;
    }

    public async EvaluateWithFinalize(abortSignal?: AbortSignal): Promise<AbstractTrigger<T>> {
        try {
            return await this.Evaluate(abortSignal);
        } finally {
            await this.Finalize(abortSignal);
        }
    }

    public abstract Evaluate(abortSignal?: AbortSignal): AbstractTrigger<T> | Promise<AbstractTrigger<T>>;

    protected OnEnter(abortSignal?: AbortSignal): void | Promise<void> {}
    protected OnExit(abortSignal?: AbortSignal): void | Promise<void> {}
    protected Finalize(abortSignal?: AbortSignal): void | Promise<void> {}
}
