import { CustomEvent, IReadonlyEvent, Listener } from "../CustomEvent";
import {
    AbstractState,
    AbstractStateMachineData,
    AbstractTransitionData,
    BaseStateMachine,
} from "../StateMachine/Base";

export abstract class DomainActionBase {}

export class DomainInputRequestClosedError extends Error {
    public constructor(message = "Input request was closed before a response was received") {
        super(message);
        this.name = "DomainInputRequestClosedError";
    }
}

type TypedConstructor<TInstance> = new (...args: any[]) => TInstance;
type TypedListener<TValue> = (value: TValue) => void;

type InputRequestResponse<TRequest extends DomainInputRequest<any, any>> =
    TRequest extends DomainInputRequest<infer TResponse, any> ? TResponse : never;

type EventConstructor<TData extends AbstractStateMachineData, TEvent extends DomainEventBase<TData>> = new (
    data: TData,
    stateName: string,
) => TEvent;

type InputRequestConstructor<
    TData extends AbstractStateMachineData,
    TRequest extends DomainInputRequest<any, TData>,
> = new (data: TData, stateName: string) => TRequest;

type RequestListener<TRequest extends DomainInputRequest<any, any>> = (request: TRequest) => void;

type EventListener<TEvent extends DomainEventBase<any>> = (event: TEvent) => void;

class TypedListenerRegistry<TBase> {
    private readonly handlers: Array<{
        ctor: TypedConstructor<TBase>;
        listener: TypedListener<TBase>;
        thisArg?: unknown;
        wrapped: Listener<[TBase]>;
    }> = [];

    public add<TSpecific extends TBase>(
        source: IReadonlyEvent<[TBase]>,
        ctor: TypedConstructor<TSpecific>,
        listener: TypedListener<TSpecific>,
        thisArg?: unknown,
    ): void {
        if (this.find(ctor, listener as TypedListener<TBase>, thisArg)) {
            return;
        }

        const wrapped: Listener<[TBase]> = (value: TBase) => {
            if (!(value instanceof ctor)) {
                return;
            }

            listener.call(thisArg, value);
        };

        this.handlers.push({
            ctor,
            listener: listener as TypedListener<TBase>,
            thisArg,
            wrapped,
        });
        source.on(wrapped);
    }

    public remove<TSpecific extends TBase>(
        source: IReadonlyEvent<[TBase]>,
        ctor: TypedConstructor<TSpecific>,
        listener: TypedListener<TSpecific>,
        thisArg?: unknown,
    ): void {
        const entry = this.find(ctor, listener as TypedListener<TBase>, thisArg);
        if (!entry) {
            return;
        }

        source.off(entry.wrapped);
        const index = this.handlers.indexOf(entry);
        if (index >= 0) {
            this.handlers.splice(index, 1);
        }
    }

    private find<TSpecific extends TBase>(
        ctor: TypedConstructor<TSpecific>,
        listener: TypedListener<TBase>,
        thisArg?: unknown,
    ) {
        return this.handlers.find((entry) => {
            return entry.ctor === ctor && entry.listener === listener && entry.thisArg === thisArg;
        });
    }
}

export interface ITypedReadonlyEvent<TValue> extends IReadonlyEvent<[TValue]> {
    on(listener: Listener<[TValue]>, thisArg?: unknown): void;
    on<TSpecific extends TValue>(
        ctor: TypedConstructor<TSpecific>,
        listener: TypedListener<TSpecific>,
        thisArg?: unknown,
    ): void;
    off(listener: Listener<[TValue]>, thisArg?: unknown): void;
    off<TSpecific extends TValue>(
        ctor: TypedConstructor<TSpecific>,
        listener: TypedListener<TSpecific>,
        thisArg?: unknown,
    ): void;
}

class TypedReadonlyEvent<TValue> implements ITypedReadonlyEvent<TValue> {
    private readonly source: IReadonlyEvent<[TValue]>;
    private readonly typedListeners = new TypedListenerRegistry<TValue>();

    public constructor(source: IReadonlyEvent<[TValue]>) {
        this.source = source;
    }

    public on(listener: Listener<[TValue]>, thisArg?: unknown): void;
    public on<TSpecific extends TValue>(
        ctor: TypedConstructor<TSpecific>,
        listener: TypedListener<TSpecific>,
        thisArg?: unknown,
    ): void;
    public on<TSpecific extends TValue>(
        listenerOrCtor: Listener<[TValue]> | TypedConstructor<TSpecific>,
        listenerOrThisArg?: TypedListener<TSpecific> | unknown,
        thisArg?: unknown,
    ): void {
        if (typeof listenerOrThisArg === "function") {
            this.typedListeners.add(
                this.source,
                listenerOrCtor as TypedConstructor<TSpecific>,
                listenerOrThisArg as TypedListener<TSpecific>,
                thisArg,
            );
            return;
        }

        this.source.on(listenerOrCtor as Listener<[TValue]>, listenerOrThisArg);
    }

    public off(listener: Listener<[TValue]>, thisArg?: unknown): void;
    public off<TSpecific extends TValue>(
        ctor: TypedConstructor<TSpecific>,
        listener: TypedListener<TSpecific>,
        thisArg?: unknown,
    ): void;
    public off<TSpecific extends TValue>(
        listenerOrCtor: Listener<[TValue]> | TypedConstructor<TSpecific>,
        listenerOrThisArg?: TypedListener<TSpecific> | unknown,
        thisArg?: unknown,
    ): void {
        if (typeof listenerOrThisArg === "function") {
            this.typedListeners.remove(
                this.source,
                listenerOrCtor as TypedConstructor<TSpecific>,
                listenerOrThisArg as TypedListener<TSpecific>,
                thisArg,
            );
            return;
        }

        this.source.off(listenerOrCtor as Listener<[TValue]>, listenerOrThisArg);
    }

    public once(listener: Listener<[TValue]>, thisArg?: unknown): void {
        this.source.once(listener, thisArg);
    }
}

export class DomainWaitHandle {
    private readonly completeCallback: () => boolean;

    public constructor(completeCallback: () => boolean) {
        this.completeCallback = completeCallback;
    }

    public complete(): boolean {
        return this.completeCallback();
    }
}

export abstract class DomainEventBase<TData extends AbstractStateMachineData> {
    private readonly _closed = new CustomEvent<[]>();
    private readonly activeHandles = new Set<object>();
    private _isOpen = true;
    private _acceptingJoins = true;

    public readonly data: TData;
    public readonly stateName: string;

    public constructor(data: TData, stateName: string) {
        this.data = data;
        this.stateName = stateName;
    }

    public static create<TData extends AbstractStateMachineData, T extends DomainEventBase<TData>>(
        this: new (data: TData, stateName: string) => T,
        data: TData,
        stateName: string,
        init?: Partial<T>,
    ): T {
        const instance = new this(data, stateName);
        if (init) {
            Object.assign(instance, init);
        }
        return instance;
    }

    public get closed(): IReadonlyEvent<[]> {
        return this._closed.asReadonly();
    }

    public get isOpen(): boolean {
        return this._isOpen;
    }

    public get hasWaiters(): boolean {
        return this.pendingCount > 0;
    }

    public get pendingCount(): number {
        return this.activeHandles.size;
    }

    public join(): DomainWaitHandle | null {
        if (!this._isOpen || !this._acceptingJoins) {
            return null;
        }

        const token = {};
        this.activeHandles.add(token);

        return new DomainWaitHandle(() => this.completeToken(token));
    }

    public close(): boolean {
        if (!this._isOpen) {
            return false;
        }

        this._isOpen = false;
        this._acceptingJoins = false;
        this.activeHandles.clear();
        this._closed.emit();
        return true;
    }

    public sealJoining(): void {
        this._acceptingJoins = false;
    }

    private completeToken(token: object): boolean {
        if (!this._isOpen || !this.activeHandles.delete(token)) {
            return false;
        }

        if (this.activeHandles.size === 0 && !this._acceptingJoins) {
            this.close();
        }

        return true;
    }
}

export interface IReadonlyDomainEventBus<TEvent extends DomainEventBase<any>> {
    get dispatched(): ITypedReadonlyEvent<TEvent>;
}

export class DomainEventBus<TEvent extends DomainEventBase<any>> implements IReadonlyDomainEventBus<TEvent> {
    private readonly _dispatched = new CustomEvent<[TEvent]>();
    private readonly _dispatchedView = new TypedReadonlyEvent<TEvent>(this._dispatched.asReadonly());

    public get dispatched(): ITypedReadonlyEvent<TEvent> {
        return this._dispatchedView;
    }

    public emit(event: TEvent, abortSignal?: AbortSignal): Promise<void> {
        if (!event.isOpen) {
            return Promise.reject(new Error("Domain event must be open"));
        }

        if (abortSignal?.aborted) {
            event.close();
            return Promise.reject(new DOMException("Operation was aborted", "AbortError"));
        }

        return new Promise<void>((resolve, reject) => {
            let isFinished = false;

            const cleanup = () => {
                event.closed.off(onClosed);
                abortSignal?.removeEventListener("abort", onAbort);
            };

            const finish = (finalize: () => void) => {
                if (isFinished) {
                    return;
                }

                isFinished = true;
                cleanup();
                finalize();
            };

            const onClosed = () => {
                finish(() => resolve());
            };

            const onAbort = () => {
                finish(() => {
                    event.close();
                    reject(new DOMException("Operation was aborted", "AbortError"));
                });
            };

            event.closed.on(onClosed);
            abortSignal?.addEventListener("abort", onAbort, { once: true });

            try {
                this._dispatched.emit(event);

                if (isFinished) {
                    return;
                }

                event.sealJoining();

                if (!event.hasWaiters && event.isOpen) {
                    event.close();
                }
            } catch (error) {
                finish(() => {
                    event.close();
                    reject(error);
                });
            }
        });
    }
}

export abstract class DomainInputRequest<TResponse, TData extends AbstractStateMachineData = AbstractStateMachineData> {
    private readonly _responded = new CustomEvent<[TResponse]>();
    private readonly _closed = new CustomEvent<[]>();
    private _isOpen = true;

    public readonly data: TData;
    public readonly stateName: string;

    public constructor(data: TData, stateName: string) {
        this.data = data;
        this.stateName = stateName;
    }

    public get responded(): IReadonlyEvent<[TResponse]> {
        return this._responded.asReadonly();
    }

    public get closed(): IReadonlyEvent<[]> {
        return this._closed.asReadonly();
    }

    public get isOpen(): boolean {
        return this._isOpen;
    }

    public respond(response: TResponse): boolean {
        if (!this._isOpen) {
            return false;
        }

        this._responded.emit(response);
        return true;
    }

    public close(): boolean {
        if (!this._isOpen) {
            return false;
        }

        this._isOpen = false;
        this._closed.emit();
        return true;
    }
}

export type DomainInputProcessResolver<TResult = void> = (result: TResult) => void;

export interface IReadonlyDomainInputRequestBus<TRequest extends DomainInputRequest<any, any>> {
    get requested(): ITypedReadonlyEvent<TRequest>;
}

export class DomainInputRequestBus<
    TRequest extends DomainInputRequest<any, any>,
> implements IReadonlyDomainInputRequestBus<TRequest> {
    private readonly _requested = new CustomEvent<[TRequest]>();
    private readonly _requestedView = new TypedReadonlyEvent<TRequest>(this._requested.asReadonly());

    public get requested(): ITypedReadonlyEvent<TRequest> {
        return this._requestedView;
    }

    public request(request: TRequest): void {
        this._requested.emit(request);
    }
}

export abstract class DomainState<
    TData extends AbstractStateMachineData,
    TEvent extends DomainEventBase<TData>,
    TRequest extends DomainInputRequest<any, TData>,
> extends AbstractState<TData> {
    private _domainEventBus: DomainEventBus<TEvent> = null;
    private _inputRequestBus: DomainInputRequestBus<TRequest> = null;
    private _domainBus: DomainBus = null;

    public Bind(
        domainEventBus: DomainEventBus<TEvent>,
        inputRequestBus: DomainInputRequestBus<TRequest>,
        domainBus: DomainBus,
    ): void {
        this._domainEventBus = domainEventBus;
        this._inputRequestBus = inputRequestBus;
        this._domainBus = domainBus;
    }

    private get domainEventBus(): DomainEventBus<TEvent> {
        if (!this._domainEventBus) {
            throw new Error("Domain event bus is not bound");
        }

        return this._domainEventBus;
    }

    private get inputRequestBus(): DomainInputRequestBus<TRequest> {
        if (!this._inputRequestBus) {
            throw new Error("Input request bus is not bound");
        }

        return this._inputRequestBus;
    }

    protected get domainBus(): DomainBus {
        if (!this._domainBus) {
            throw new Error("Domain bus is not bound");
        }

        return this._domainBus;
    }

    protected Emit<TSpecificEvent extends TEvent>(
        eventOrCtor: TSpecificEvent | EventConstructor<TData, TSpecificEvent>,
        abortSignal?: AbortSignal,
    ): Promise<void> {
        return this.domainEventBus.emit(this.getEventInstance(eventOrCtor), abortSignal ?? this.abortSignal);
    }

    protected RequestInput<TSpecificRequest extends TRequest>(
        request: TSpecificRequest,
        abortSignal?: AbortSignal,
    ): Promise<InputRequestResponse<TSpecificRequest>>;

    protected RequestInput<TSpecificRequest extends TRequest>(
        requestCtor: InputRequestConstructor<TData, TSpecificRequest>,
        abortSignal?: AbortSignal,
    ): Promise<InputRequestResponse<TSpecificRequest>>;

    protected RequestInput<TSpecificRequest extends TRequest>(
        requestOrCtor: TSpecificRequest | InputRequestConstructor<TData, TSpecificRequest>,
        abortSignal?: AbortSignal,
    ): Promise<InputRequestResponse<TSpecificRequest>> {
        const request = this.getInputRequestInstance(requestOrCtor);
        return this.ProcessInput(
            request,
            (response, resolve) => {
                resolve(response);
            },
            abortSignal,
        );
    }

    protected ProcessInput<TResult, TSpecificRequest extends TRequest>(
        requestCtor: InputRequestConstructor<TData, TSpecificRequest>,
        process: (
            response: InputRequestResponse<TSpecificRequest>,
            resolve: DomainInputProcessResolver<TResult>,
        ) => void | Promise<void>,
        abortSignal?: AbortSignal,
    ): Promise<TResult>;

    protected ProcessInput<TResult, TSpecificRequest extends TRequest>(
        request: TSpecificRequest,
        process: (
            response: InputRequestResponse<TSpecificRequest>,
            resolve: DomainInputProcessResolver<TResult>,
        ) => void | Promise<void>,
        abortSignal?: AbortSignal,
    ): Promise<TResult>;

    protected ProcessInput<TResult, TSpecificRequest extends TRequest>(
        requestOrCtor: TSpecificRequest | InputRequestConstructor<TData, TSpecificRequest>,
        process: (
            response: InputRequestResponse<TSpecificRequest>,
            resolve: DomainInputProcessResolver<TResult>,
        ) => void | Promise<void>,
        abortSignal?: AbortSignal,
    ): Promise<TResult> {
        return this.ProcessInputCore(this.getInputRequestInstance(requestOrCtor), process, abortSignal);
    }

    private ProcessInputCore<TResult, TSpecificRequest extends TRequest>(
        request: TSpecificRequest,
        process: (
            response: InputRequestResponse<TSpecificRequest>,
            resolve: DomainInputProcessResolver<TResult>,
        ) => void | Promise<void>,
        abortSignal?: AbortSignal,
    ): Promise<TResult> {
        const signal = abortSignal ?? this.abortSignal;

        if (!request.isOpen) {
            return Promise.reject(new Error("Input request must be open"));
        }

        if (signal?.aborted) {
            request.close();
            return Promise.reject(new DOMException("Operation was aborted", "AbortError"));
        }

        return new Promise<TResult>((resolvePromise, reject) => {
            let isFinished = false;
            let processing = Promise.resolve();

            const cleanup = () => {
                request.responded.off(onResponse);
                request.closed.off(onClosed);
                signal?.removeEventListener("abort", onAbort);
            };

            const finish = (finalize: () => void) => {
                if (isFinished) {
                    return;
                }

                isFinished = true;
                cleanup();
                request.close();
                finalize();
            };

            const resolve = (result: TResult) => {
                finish(() => resolvePromise(result));
            };

            const onAbort = () => {
                finish(() => reject(new DOMException("Operation was aborted", "AbortError")));
            };

            const onClosed = () => {
                if (isFinished) {
                    return;
                }

                finish(() => reject(new DomainInputRequestClosedError()));
            };

            const onResponse = (response: InputRequestResponse<TSpecificRequest>) => {
                processing = processing
                    .then(async () => {
                        if (isFinished || !request.isOpen) {
                            return;
                        }

                        await process(response, resolve);
                    })
                    .catch((error: unknown) => {
                        finish(() => reject(error));
                    });
            };

            request.responded.on(onResponse);
            request.closed.on(onClosed);
            signal?.addEventListener("abort", onAbort, { once: true });
            this.inputRequestBus.request(request);
        });
    }

    private getEventInstance<TSpecificEvent extends TEvent>(
        eventOrCtor: TSpecificEvent | EventConstructor<TData, TSpecificEvent>,
    ): TSpecificEvent {
        if (eventOrCtor instanceof DomainEventBase) {
            return eventOrCtor;
        }

        return new eventOrCtor(this.data, this.constructor.name);
    }

    private getInputRequestInstance<TSpecificRequest extends TRequest>(
        requestOrCtor: TSpecificRequest | InputRequestConstructor<TData, TSpecificRequest>,
    ): TSpecificRequest {
        if (requestOrCtor instanceof DomainInputRequest) {
            return requestOrCtor;
        }

        return new requestOrCtor(this.data, this.constructor.name);
    }
}

abstract class DomainPortBase {}

export class DomainPort<
    TData extends AbstractStateMachineData,
    TEvent extends DomainEventBase<TData>,
    TInputRequest extends DomainInputRequest<any, TData>,
> extends DomainPortBase {
    public readonly domainEvents: IReadonlyDomainEventBus<TEvent>;
    public readonly inputRequests: IReadonlyDomainInputRequestBus<TInputRequest>;

    public constructor(stateMachine: DomainBaseStateMachine<TData, TEvent, TInputRequest>) {
        super();
        this.domainEvents = stateMachine.domainEventBus;
        this.inputRequests = stateMachine.inputRequestBus;
    }
}

export class DomainPortKey<
    TData extends AbstractStateMachineData,
    TEvent extends DomainEventBase<TData>,
    TInputRequest extends DomainInputRequest<any, TData>,
> {
    public constructor(public readonly name: string) {}
}

type DomainPortListener<
    TData extends AbstractStateMachineData,
    TEvent extends DomainEventBase<TData>,
    TInputRequest extends DomainInputRequest<any, TData>,
> = (port: DomainPort<TData, TEvent, TInputRequest>) => void;

export interface IDomainPortEventSource {
    on<
        TData extends AbstractStateMachineData,
        TEvent extends DomainEventBase<TData>,
        TInputRequest extends DomainInputRequest<any, TData>,
    >(
        key: DomainPortKey<TData, TEvent, TInputRequest>,
        listener: DomainPortListener<TData, TEvent, TInputRequest>,
        thisArg?: unknown,
    ): void;
    off<
        TData extends AbstractStateMachineData,
        TEvent extends DomainEventBase<TData>,
        TInputRequest extends DomainInputRequest<any, TData>,
    >(
        key: DomainPortKey<TData, TEvent, TInputRequest>,
        listener: DomainPortListener<TData, TEvent, TInputRequest>,
        thisArg?: unknown,
    ): void;
    once<
        TData extends AbstractStateMachineData,
        TEvent extends DomainEventBase<TData>,
        TInputRequest extends DomainInputRequest<any, TData>,
    >(
        key: DomainPortKey<TData, TEvent, TInputRequest>,
        listener: DomainPortListener<TData, TEvent, TInputRequest>,
        thisArg?: unknown,
    ): void;
}

class DomainPortEventSource implements IDomainPortEventSource {
    private readonly getEvent: <
        TData extends AbstractStateMachineData,
        TEvent extends DomainEventBase<TData>,
        TInputRequest extends DomainInputRequest<any, TData>,
    >(
        key: DomainPortKey<TData, TEvent, TInputRequest>,
    ) => IReadonlyEvent<[DomainPort<TData, TEvent, TInputRequest>]>;

    public constructor(
        getEvent: <
            TData extends AbstractStateMachineData,
            TEvent extends DomainEventBase<TData>,
            TInputRequest extends DomainInputRequest<any, TData>,
        >(
            key: DomainPortKey<TData, TEvent, TInputRequest>,
        ) => IReadonlyEvent<[DomainPort<TData, TEvent, TInputRequest>]>,
    ) {
        this.getEvent = getEvent;
    }

    public on<
        TData extends AbstractStateMachineData,
        TEvent extends DomainEventBase<TData>,
        TInputRequest extends DomainInputRequest<any, TData>,
    >(
        key: DomainPortKey<TData, TEvent, TInputRequest>,
        listener: DomainPortListener<TData, TEvent, TInputRequest>,
        thisArg?: unknown,
    ): void {
        this.getEvent(key).on(listener, thisArg);
    }

    public off<
        TData extends AbstractStateMachineData,
        TEvent extends DomainEventBase<TData>,
        TInputRequest extends DomainInputRequest<any, TData>,
    >(
        key: DomainPortKey<TData, TEvent, TInputRequest>,
        listener: DomainPortListener<TData, TEvent, TInputRequest>,
        thisArg?: unknown,
    ): void {
        this.getEvent(key).off(listener, thisArg);
    }

    public once<
        TData extends AbstractStateMachineData,
        TEvent extends DomainEventBase<TData>,
        TInputRequest extends DomainInputRequest<any, TData>,
    >(
        key: DomainPortKey<TData, TEvent, TInputRequest>,
        listener: DomainPortListener<TData, TEvent, TInputRequest>,
        thisArg?: unknown,
    ): void {
        this.getEvent(key).once(listener, thisArg);
    }
}

export class DomainBus {
    private readonly _ports = new Map<DomainPortKey<any, any, any>, DomainPort<any, any, any>>();
    private readonly _portRegisteredEvents = new Map<
        DomainPortKey<any, any, any>,
        CustomEvent<[DomainPort<any, any, any>]>
    >();
    private readonly _portUnregisteredEvents = new Map<
        DomainPortKey<any, any, any>,
        CustomEvent<[DomainPort<any, any, any>]>
    >();
    public readonly portRegistered: IDomainPortEventSource = new DomainPortEventSource((key) =>
        this.getPortRegisteredEvent(key),
    );
    public readonly portUnregistered: IDomainPortEventSource = new DomainPortEventSource((key) =>
        this.getPortUnregisteredEvent(key),
    );

    public registerPort<
        TData extends AbstractStateMachineData,
        TEvent extends DomainEventBase<TData>,
        TInputRequest extends DomainInputRequest<any, TData>,
    >(
        key: DomainPortKey<TData, TEvent, TInputRequest>,
        stateMachine: DomainBaseStateMachine<TData, TEvent, TInputRequest>,
    ): DomainPort<TData, TEvent, TInputRequest> {
        if (this._ports.has(key)) {
            throw new Error(`Port already registered for key "${key.name}"`);
        }

        const port = new DomainPort(stateMachine);
        this._ports.set(key, port);
        this.getPortRegisteredEvent(key).emit(port);
        return port;
    }

    public getPort<
        TData extends AbstractStateMachineData,
        TEvent extends DomainEventBase<TData>,
        TInputRequest extends DomainInputRequest<any, TData>,
    >(
        key: DomainPortKey<TData, TEvent, TInputRequest>,
    ): DomainPort<TData, TEvent, TInputRequest> {
        const port = this.tryGetPort(key);

        if (!port) {
            throw new Error(`Port not found for key "${key.name}"`);
        }

        return port;
    }

    public tryGetPort<
        TData extends AbstractStateMachineData,
        TEvent extends DomainEventBase<TData>,
        TInputRequest extends DomainInputRequest<any, TData>,
    >(
        key: DomainPortKey<TData, TEvent, TInputRequest>,
    ): DomainPort<TData, TEvent, TInputRequest> | null {
        const port = this._ports.get(key);
        return (port as DomainPort<TData, TEvent, TInputRequest>) ?? null;
    }

    public unregisterPort<
        TData extends AbstractStateMachineData,
        TEvent extends DomainEventBase<TData>,
        TInputRequest extends DomainInputRequest<any, TData>,
    >(
        key: DomainPortKey<TData, TEvent, TInputRequest>,
    ): DomainPort<TData, TEvent, TInputRequest> | null {
        const port = this.tryGetPort(key);
        if (!port) {
            return null;
        }

        this._ports.delete(key);
        this.getPortUnregisteredEvent(key).emit(port);
        return port;
    }

    private getPortRegisteredEvent<
        TData extends AbstractStateMachineData,
        TEvent extends DomainEventBase<TData>,
        TInputRequest extends DomainInputRequest<any, TData>,
    >(
        key: DomainPortKey<TData, TEvent, TInputRequest>,
    ): CustomEvent<[DomainPort<TData, TEvent, TInputRequest>]> {
        return this.getPortEvent(this._portRegisteredEvents, key);
    }

    private getPortUnregisteredEvent<
        TData extends AbstractStateMachineData,
        TEvent extends DomainEventBase<TData>,
        TInputRequest extends DomainInputRequest<any, TData>,
    >(
        key: DomainPortKey<TData, TEvent, TInputRequest>,
    ): CustomEvent<[DomainPort<TData, TEvent, TInputRequest>]> {
        return this.getPortEvent(this._portUnregisteredEvents, key);
    }

    private getPortEvent<
        TData extends AbstractStateMachineData,
        TEvent extends DomainEventBase<TData>,
        TInputRequest extends DomainInputRequest<any, TData>,
    >(
        storage: Map<DomainPortKey<any, any, any>, CustomEvent<[DomainPort<any, any, any>]>>,
        key: DomainPortKey<TData, TEvent, TInputRequest>,
    ): CustomEvent<[DomainPort<TData, TEvent, TInputRequest>]> {
        let event = storage.get(key);

        if (!event) {
            event = new CustomEvent<[DomainPort<any, any, any>]>();
            storage.set(key, event);
        }

        return event as CustomEvent<[DomainPort<TData, TEvent, TInputRequest>]>;
    }
}

export type DomainKeyBusPair<
    TData extends AbstractStateMachineData,
    TEvent extends DomainEventBase<TData>,
    TInputRequest extends DomainInputRequest<any, TData>,
> = {
    key: DomainPortKey<TData, TEvent, TInputRequest>;
    bus: DomainBus;
};

export class DomainBaseStateMachine<
    TData extends AbstractStateMachineData,
    TEvent extends DomainEventBase<TData>,
    TInputRequest extends DomainInputRequest<any, TData>,
> extends BaseStateMachine<TData> {
    public readonly domainEventBus: IReadonlyDomainEventBus<TEvent>;
    public readonly inputRequestBus: IReadonlyDomainInputRequestBus<TInputRequest>;
    public readonly domainBus: DomainBus;
    public readonly domainPortKey: DomainPortKey<TData, TEvent, TInputRequest>;

    public constructor(
        states: DomainState<TData, TEvent, TInputRequest>[],
        transitionData: AbstractTransitionData<TData>,
        data: TData,
        keyBusPair: DomainKeyBusPair<TData, TEvent, TInputRequest>,
        parentSignal?: AbortSignal,
    ) {
        super(states, transitionData, data, parentSignal);

        const domainEventBus = new DomainEventBus<TEvent>();
        const inputRequestBus = new DomainInputRequestBus<TInputRequest>();

        this.domainEventBus = domainEventBus;
        this.inputRequestBus = inputRequestBus;
        this.domainBus = keyBusPair.bus;
        this.domainPortKey = keyBusPair.key;

        for (const state of states) {
            state.Bind(domainEventBus, inputRequestBus, this.domainBus);
        }

        this.domainBus.registerPort(this.domainPortKey, this);
    }

    public override async Execute(): Promise<TData> {
        try {
            return await super.Execute();
        } finally {
            this.domainBus.unregisterPort(this.domainPortKey);
        }
    }
}
