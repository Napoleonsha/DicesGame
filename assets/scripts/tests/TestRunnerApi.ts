import { Component, error, log } from "cc";

export type AsyncTestCase = () => Promise<void>;

export class TestRunnerApi {
    private readonly owner: Component;
    private readonly scope: string;

    public constructor(owner: Component, scope: string) {
        this.owner = owner;
        this.scope = scope;
    }

    public async runTests(tests: AsyncTestCase[]): Promise<void> {
        let passed = 0;
        let failed = 0;
        const total = tests.length;

        for (let index = 0; index < tests.length; index += 1) {
            const test = tests[index];
            const testLabel = `#${index + 1}/${total} ${test.name}`;

            try {
                await test();
                passed += 1;
                log(`[${this.scope}] PASS ${testLabel}`);
            } catch (err) {
                failed += 1;
                error(`[${this.scope}] FAIL ${testLabel}`, err);
            }
        }

        log(`[${this.scope}] Finished. Passed: ${passed}, Failed: ${failed}`);
    }

    public async waitUntil(predicate: () => boolean, errorMessage: string, maxFrames = 120): Promise<void> {
        for (let i = 0; i < maxFrames; i += 1) {
            if (predicate()) {
                return;
            }

            await this.nextFrame();
        }

        throw new Error(errorMessage);
    }

    public nextFrame(): Promise<void> {
        return new Promise((resolve) => {
            this.owner.scheduleOnce(() => resolve(), 0);
        });
    }

    public assert(condition: boolean, message: string): void {
        if (!condition) {
            throw new Error(message);
        }
    }

    public assertEqual<T>(actual: T, expected: T, message: string): void {
        if (actual !== expected) {
            throw new Error(`${message}. Expected: ${expected}, actual: ${actual}`);
        }
    }
}
