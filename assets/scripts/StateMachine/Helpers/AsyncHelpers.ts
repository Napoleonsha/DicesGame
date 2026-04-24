export class AbortError extends Error {
    constructor() {
        super("Operation was aborted");
        this.name = "AbortError";
    }
}

export function abortable<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
    return new Promise<T>((resolve, reject) => {
        if (signal.aborted) {
            reject(new AbortError());
            return;
        }

        const onAbort = () => {
            reject(new AbortError());
        };

        // signal.addEventListener("abort", onAbort, { once: true });

        // promise
        //     .then(resolve)
        //     .catch(reject)
        //     .finally(() => signal.removeEventListener("abort", onAbort));

        // Replaced by compatibility reason!!!!
        const cleanup = () => {
            signal.removeEventListener("abort", onAbort);
        };

        signal.addEventListener("abort", onAbort, { once: true });

        promise.then(
            value => {
                cleanup();
                resolve(value);
            },
            err => {
                cleanup();
                reject(err);
            }
        );

    });
}

export function waitUntil<T>(
    getter: () => T,
    predicate: (v: T) => boolean,
    signal?: AbortSignal
): Promise<T> {
    return new Promise((resolve, reject) => {
        const id = setInterval(() => {
            if (signal?.aborted) {
                clearInterval(id);
                reject();//new DOMException("Aborted", "AbortError")
            }

            const v = getter();
            if (predicate(v)) {
                clearInterval(id);
                resolve(v);
            }
        }, 16);
    });
}

export function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export function delayWithCancellation(
    ms: number,
    signal: AbortSignal
): Promise<void> {
    return abortable(delay(ms), signal);
}
