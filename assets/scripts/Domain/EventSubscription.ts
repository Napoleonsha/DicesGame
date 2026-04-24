import type {
    DomainEventBase,
    DomainWaitHandle,
    IReadonlyDomainEventBus,
} from "./DomainBaseStateMachine";

type EventConstructor<TEvent extends DomainEventBase<any>> = new (...args: any[]) => TEvent;

export class EventSubscription<
    TBusEvent extends DomainEventBase<any>,
    TEvent extends TBusEvent,
> {
    private readonly eventCtor: EventConstructor<TEvent>;
    private readonly onOpened?: (event: TEvent) => void;
    private readonly thisArg?: unknown;

    private _bus: IReadonlyDomainEventBus<TBusEvent> = null;
    private _event: TEvent = null;
    private _handle: DomainWaitHandle | null = null;
    public autoJoin = true;
    public onClosed?: () => void;

    public constructor(
        eventCtor: EventConstructor<TEvent>,
        onOpened?: (event: TEvent) => void,
        thisArg?: unknown,
    ) {
        this.eventCtor = eventCtor;
        this.onOpened = onOpened;
        this.thisArg = thisArg;
    }

    public get current(): TEvent | null {
        return this._event;
    }

    public get isActive(): boolean {
        return this._event !== null;
    }

    public get hasJoined(): boolean {
        return this._handle !== null;
    }

    public bind(bus: IReadonlyDomainEventBus<TBusEvent>): void {
        this.unbind();
        this._bus = bus;
        this._bus.dispatched.on(this.eventCtor, this.handleEvent, this);
    }

    public unbind(): void {
        this._bus?.dispatched.off(this.eventCtor, this.handleEvent, this);
        this.deactivateEvent();
        this._bus = null;
    }

    public join(): DomainWaitHandle | null {
        if (!this._event) {
            return null;
        }

        if (this._handle !== null) {
            return this._handle;
        }

        this._handle = this._event.join();
        return this._handle;
    }

    public complete(): boolean {
        if (!this._handle) {
            return false;
        }

        const handle = this._handle;
        const completed = handle.complete();

        if (completed) {
            this._handle = null;
        }

        return completed;
    }

    private handleEvent(event: TEvent): void {
        this.deactivateEvent();
        this._event = event;
        this._event.closed.on(this.handleEventClosed, this);

        if (this.autoJoin) {
            this.join();
        }

        this.onOpened?.call(this.thisArg, event);
    }

    private handleEventClosed(): void {
        this.deactivateEvent();
    }

    private deactivateEvent(notifyClosed = true): void {
        if (!this._event) {
            return;
        }

        this._event.closed.off(this.handleEventClosed, this);
        this._event = null;
        this._handle = null;

        if (notifyClosed) {
            this.onClosed?.call(this.thisArg);
        }
    }
}
