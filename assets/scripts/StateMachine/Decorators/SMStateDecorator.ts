export function SMState<E extends Record<string, any>>(enumType: E) {
    return function <T extends new (...args: any[]) => {}>(ctor: T) {
        const id = enumType[ctor.name as keyof E];

        if (id === undefined) {
            throw new Error(`State "${ctor.name}" not found in enum`);
        }

        return class extends ctor {
            //public readonly id = id;
        };
    };
}