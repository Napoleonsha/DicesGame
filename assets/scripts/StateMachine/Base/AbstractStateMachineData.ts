export abstract class AbstractStateMachineData {
    public get isStateMachineData(): boolean {
        return true;
    }

    static create<T extends AbstractStateMachineData>(this: new () => T, init?: Partial<T>): T {
        const instance = new this();
        if (init) {
            Object.assign(instance, init);
        }
        return instance;
    }
}
