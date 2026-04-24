export const FarkleIntents = {
    Roll: "roll",
    ScoreAndRoll: "scoreAndRoll",
    ScoreAndPass: "scoreAndPass",
    FarkleReroll: "farkleReroll",
    FarkleContinue: "farkleContinue",
} as const;

export type FarkleIntent = (typeof FarkleIntents)[keyof typeof FarkleIntents];
