import type {
    DomainInputRequest,
    IReadonlyDomainInputRequestBus,
} from "./DomainBaseStateMachine";

type InputRequestConstructor<TRequest extends DomainInputRequest<any, any>> =
    new (...args: any[]) => TRequest;

type InputRequestResponse<TRequest extends DomainInputRequest<any, any>> =
    TRequest extends DomainInputRequest<infer TResponse, any> ? TResponse : never;

export class RequestSubscription<
    TBusRequest extends DomainInputRequest<any, any>,
    TRequest extends TBusRequest,
> {
    private readonly requestCtor: InputRequestConstructor<TRequest>;
    private readonly onOpened?: (request: TRequest) => void;
    private readonly onClosed?: () => void;

    private _bus: IReadonlyDomainInputRequestBus<TBusRequest> = null;
    private _request: TRequest = null;

    public constructor(
        requestCtor: InputRequestConstructor<TRequest>,
        onOpened?: (request: TRequest) => void,
        onClosed?: () => void,
    ) {
        this.requestCtor = requestCtor;
        this.onOpened = onOpened;
        this.onClosed = onClosed;
    }

    public get current(): TRequest | null {
        return this._request;
    }

    public get isActive(): boolean {
        return this._request !== null;
    }

    public bind(bus: IReadonlyDomainInputRequestBus<TBusRequest>): void {
        this.unbind();
        this._bus = bus;
        this._bus.requested.on(this.requestCtor, this.handleRequest, this);
    }

    public unbind(): void {
        this._bus?.requested.off(this.requestCtor, this.handleRequest, this);
        this.deactivateRequest();
        this._bus = null;
    }

    public respond(response: InputRequestResponse<TRequest>): boolean {
        if (!this._request) {
            return false;
        }

        return this._request.respond(response);
    }

    private handleRequest(request: TRequest): void {
        this.deactivateRequest();
        this._request = request;
        this._request.closed.on(this.handleRequestClosed, this);
        this.onOpened?.(request);
    }

    private handleRequestClosed(): void {
        this.deactivateRequest();
    }

    private deactivateRequest(notifyClosed = true): void {
        if (!this._request) {
            return;
        }

        this._request.closed.off(this.handleRequestClosed, this);
        this._request = null;

        if (notifyClosed) {
            this.onClosed?.();
        }
    }
}
