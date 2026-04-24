export class RunSession {
    public active: boolean;
    public currentBattleId: string | null;
    public currentScore: number;
    public rolledDices: number[];

    constructor(
        active: boolean = false,
        currentBattleId: string | null = null,
        currentScore: number = 0,
        rolledDices: number[] = [],
    ) {
        this.active = active;
        this.currentBattleId = currentBattleId;
        this.currentScore = currentScore;
        this.rolledDices = rolledDices.slice();
    }

    public clone(): RunSession {
        return new RunSession(this.active, this.currentBattleId, this.currentScore, this.rolledDices);
    }

    public static createInactive(): RunSession {
        return new RunSession(false, null, 0, []);
    }

    public static createActive(battleId: string): RunSession {
        return new RunSession(true, battleId, 0, []);
    }

    public static tryParse(raw: unknown): RunSession | null {
        if (!raw || typeof raw !== "object") {
            return null;
        }

        const candidate = raw as {
            active?: unknown;
            currentBattleId?: unknown;
            currentScore?: unknown;
            rolledDices?: unknown;
        };

        if (typeof candidate.active !== "boolean") {
            return null;
        }

        if (
            candidate.currentBattleId !== null &&
            candidate.currentBattleId !== undefined &&
            typeof candidate.currentBattleId !== "string"
        ) {
            return null;
        }

        if (typeof candidate.currentScore !== "number" || !Number.isFinite(candidate.currentScore)) {
            return null;
        }

        if (!Array.isArray(candidate.rolledDices) || candidate.rolledDices.some((item) => typeof item !== "number")) {
            return null;
        }

        const currentBattleId =
            typeof candidate.currentBattleId === "string" ? candidate.currentBattleId : null;

        return new RunSession(
            candidate.active,
            currentBattleId,
            candidate.currentScore,
            candidate.rolledDices.slice(),
        );
    }
}
