export type MethodKeys<T> = {
    [K in keyof T]-?: T[K] extends (...args: any[]) => any ? K : never;
}[keyof T];

export function hasMethod<T>(value: unknown, methodName: MethodKeys<T>): value is T {
    return typeof (value as T | null)?.[methodName] === "function";
}
