export type Listener<TArgs extends unknown[]> = (...args: TArgs) => void;

type Subscription<TArgs extends unknown[]> = {
  fn: Listener<TArgs>;
  thisArg?: unknown;
  once: boolean;
  isActive: boolean;
};

export interface IReadonlyEvent<TArgs extends unknown[]> {
  on(listener: Listener<TArgs>, thisArg?: unknown): void;
  off(listener: Listener<TArgs>, thisArg?: unknown): void;
  once(listener: Listener<TArgs>, thisArg?: unknown): void;
}

export class CustomEvent<TArgs extends unknown[]> implements IReadonlyEvent<TArgs> {
  private listeners: Subscription<TArgs>[] = [];
  private emitDepth = 0;
  private needsCleanup = false;
  private _readonlyApi?: IReadonlyEvent<TArgs>;

  public on(listener: Listener<TArgs>, thisArg?: unknown): void {
    const subscription = this.findSubscription(listener, thisArg);
    if (subscription) {
      subscription.once = false;
      return;
    }

    this.listeners.push({ fn: listener, thisArg, once: false, isActive: true });
  }

  public once(listener: Listener<TArgs>, thisArg?: unknown): void {
    const subscription = this.findSubscription(listener, thisArg);
    if (subscription) {
      subscription.once = true;
      return;
    }

    this.listeners.push({ fn: listener, thisArg, once: true, isActive: true });
  }

  public off(listener: Listener<TArgs>, thisArg?: unknown): void {
    const subscription = this.findSubscription(listener, thisArg);
    if (!subscription) {
      return;
    }

    subscription.isActive = false;
    this.needsCleanup = true;

    if (this.emitDepth === 0) {
      this.compactListeners();
    }
  }

  public emit(...args: TArgs): void {
    if (this.listeners.length === 0) {
      return;
    }

    const currentListeners = this.listeners;
    const length = currentListeners.length;
    this.emitDepth += 1;

    try {
      for (let i = 0; i < length; i++) {
        const item = currentListeners[i];

        if (!item?.isActive) {
          continue;
        }

        if (item.once) {
          item.isActive = false;
          this.needsCleanup = true;
        }

        item.fn.apply(item.thisArg, args);
      }
    } finally {
      this.emitDepth -= 1;
      if (this.emitDepth === 0) {
        this.compactListeners();
      }
    }
  }

  public clear(): void {
    if (this.listeners.length === 0) {
      return;
    }

    for (let i = 0; i < this.listeners.length; i++) {
      this.listeners[i].isActive = false;
    }

    this.needsCleanup = true;

    if (this.emitDepth === 0) {
      this.listeners = [];
      this.needsCleanup = false;
    }
  }

  public has(listener: Listener<TArgs>, thisArg?: unknown): boolean {
    return this.findSubscription(listener, thisArg) !== undefined;
  }

  public get listenerCount(): number {
    return this.listeners.length;
  }

  public asReadonly(): IReadonlyEvent<TArgs> {
    if (!this._readonlyApi) {
      this._readonlyApi = {
        on: this.on.bind(this),
        off: this.off.bind(this),
        once: this.once.bind(this),
      };
    }
    return this._readonlyApi;
  }

  private compactListeners(): void {
    if (!this.needsCleanup) {
      return;
    }

    this.listeners = this.listeners.filter((item) => item.isActive);
    this.needsCleanup = false;
  }

  private findSubscription(listener: Listener<TArgs>, thisArg?: unknown): Subscription<TArgs> | undefined {
    const listeners = this.listeners;
    for (let i = 0; i < listeners.length; i++) {
      const item = listeners[i];
      if (item.isActive && item.fn === listener && item.thisArg === thisArg) {
        return item;
      }
    }
    return undefined;
  }
}
