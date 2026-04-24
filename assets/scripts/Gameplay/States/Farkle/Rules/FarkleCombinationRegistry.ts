import { IFarkleCombination } from "./IFarkleCombinations";

export class FarkleCombinationRegistry {
    private static instance: FarkleCombinationRegistry | null = null;
    private combinations: IFarkleCombination[] = [];

    public static getInstance(): FarkleCombinationRegistry {
        if (this.instance === null) {
            this.instance = new FarkleCombinationRegistry();
        }

        return this.instance;
    }

    public static register(combination: IFarkleCombination): void {
        this.getInstance().add(combination);
    }

    public static getAll(): IFarkleCombination[] {
        return this.getInstance().list();
    }

    public static clear(): void {
        this.getInstance().reset();
    }

    public register(combination: IFarkleCombination): void {
        this.add(combination);
    }

    public getAll(): IFarkleCombination[] {
        return this.list();
    }

    public clear(): void {
        this.reset();
    }

    private add(combination: IFarkleCombination): void {
        this.combinations.push(combination);
    }

    private list(): IFarkleCombination[] {
        return [...this.combinations];
    }

    private reset(): void {
        this.combinations.length = 0;
    }
}
