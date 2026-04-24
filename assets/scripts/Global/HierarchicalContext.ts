export type ContextType<T> = abstract new (...args: any[]) => T;
type ContextKey<T> = string | ContextType<T>;

export class HierarchicalContext {
    private parent: HierarchicalContext | null = null;
    private values: Map<ContextKey<any>, any> = new Map();
    private children: Set<HierarchicalContext> = new Set();

    constructor(parent?: HierarchicalContext) {
        if (parent) {
            this.setParent(parent);
        }
    }

    setParent(parent: HierarchicalContext | null): void {
        if (this.parent) {
            this.parent.children.delete(this);
        }

        this.parent = parent;

        if (this.parent) {
            this.parent.children.add(this);
        }
    }

    getParent(): HierarchicalContext | null {
        return this.parent;
    }

    public register<T>(value: T): void;
    public register<T>(id: string, value: T): void;
    public register<T>(valueOrId: T | string, value?: T): void {
        const hasExplicitId = arguments.length === 2;
        const registrationValue = hasExplicitId ? (value as T) : (valueOrId as T);
        const id = hasExplicitId ? (valueOrId as string) : undefined;
        const typeKey = this.tryGetTypeKey(registrationValue);

        if (typeKey === null && id === undefined) {
            throw new Error("Context registration without id requires a class instance");
        }

        if (typeKey !== null) {
            this.registerByKey(typeKey, registrationValue);
        }

        if (id !== undefined) {
            this.registerByKey(id, registrationValue);
        }
    }

    public unregister<T>(value: T): void;
    public unregister<T>(id: string, value: T): void;
    public unregister(id: string): void;
    public unregister<T>(valueOrId: T | string, value?: T): void {
        const hasExplicitId = arguments.length === 2;
        const registrationValue = hasExplicitId ? (value as T) : (valueOrId as T);
        const id = hasExplicitId ? (valueOrId as string) : (typeof valueOrId === "string" ? valueOrId : undefined);
        const typeKey = hasExplicitId || typeof valueOrId !== "string" ? this.tryGetTypeKey(registrationValue) : null;

        if (typeKey === null && id === undefined) {
            throw new Error("Context unregistration without id requires a class instance");
        }

        if (typeKey !== null) {
            this.unregisterByKey(typeKey);
        }

        if (id !== undefined) {
            this.unregisterByKey(id);
        }
    }

    public resolve<T>(type: ContextType<T>): T | null;
    public resolve<T>(id: string): T | null;
    public resolve<T>(key: ContextKey<T>): T | null {
        return this.resolveByKey(key);
    }

    public getRequired<T>(type: ContextType<T>): T;
    public getRequired<T>(id: string): T;
    public getRequired<T>(key: ContextKey<T>): T {
        const value = this.resolveByKey(key);
        if (value === null) {
            throw new Error(`Value not found in context hierarchy: ${this.describeKey(key)}`);
        }
        return value;
    }

    destroy(): void {
        const children = Array.from(this.children);
        for (const child of children) {
            child.destroy();
        }

        this.clear();

        if (this.parent) {
            this.parent.children.delete(this);
            this.parent = null;
        }

        this.children.clear();
    }

    public has<T>(type: ContextType<T>): boolean;
    public has(id: string): boolean;
    public has(key: ContextKey<any>): boolean {
        return this.hasByKey(key);
    }

    public hasLocal<T>(type: ContextType<T>): boolean;
    public hasLocal(id: string): boolean;
    public hasLocal(key: ContextKey<any>): boolean {
        return this.values.has(key);
    }

    createChild(): HierarchicalContext {
        const child = new HierarchicalContext(this);
        this.children.add(child);
        return child;
    }

    getChildren(): HierarchicalContext[] {
        return Array.from(this.children);
    }

    getAllValues(): Map<ContextKey<any>, any> {
        const result = new Map<ContextKey<any>, any>();

        if (this.parent) {
            const parentValues = this.parent.getAllValues();
            parentValues.forEach((value, key) => {
                result.set(key, value);
            });
        }

        this.values.forEach((value, key) => {
            result.set(key, value);
        });

        return result;
    }

    clear(): void {
        this.values.clear();
    }

    private registerByKey<T>(key: ContextKey<T>, value: T): void {
        if (this.values.has(key)) {
            console.log(`${this.describeKey(key)} in values already exists`);
            return;
        }

        this.values.set(key, value);
    }

    private unregisterByKey<T>(key: ContextKey<T>): void {
        this.values.delete(key);
    }

    private tryGetTypeKey<T>(value: T): ContextType<T> | null {
        if (value === null || value === undefined) {
            return null;
        }

        const valueType = typeof value;
        if (valueType !== "object" && valueType !== "function") {
            return null;
        }

        const key = (value as { constructor?: Function }).constructor ?? null;
        if (key === null || key === Object || key === Array || key === String || key === Number || key === Boolean) {
            return null;
        }

        return key as ContextType<T>;
    }

    private describeKey(key: ContextKey<any>): string {
        return typeof key === "string" ? key : key.name;
    }

    private resolveByKey<T>(key: ContextKey<T>): T | null {
        if (this.values.has(key)) {
            return this.values.get(key);
        }

        if (this.parent) {
            return this.parent.resolveByKey(key);
        }

        return null;
    }

    private hasByKey(key: ContextKey<any>): boolean {
        return this.values.has(key) || (this.parent ? this.parent.hasByKey(key) : false);
    }
}
