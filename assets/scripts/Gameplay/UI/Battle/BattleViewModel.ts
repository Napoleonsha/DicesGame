export enum EBattleUiPhase {
    Hidden,
    Running,
    ResolvingDamage,
    Finished,
}

export enum EBattleSide {
    None = "none",
    Player = "player",
    Enemy = "enemy",
}

export class BattleViewModel {
    public static readonly Hidden = new BattleViewModel(
        EBattleUiPhase.Hidden,
        EBattleSide.None,
        false,
        0,
        0,
        0,
        0,
        0,
        0,
    );

    public readonly phase: EBattleUiPhase;
    public readonly activeSide: EBattleSide;
    public readonly visible: boolean;
    public readonly playerCurrentHealth: number;
    public readonly playerMaxHealth: number;
    public readonly playerHealthProgress: number;
    public readonly enemyCurrentHealth: number;
    public readonly enemyMaxHealth: number;
    public readonly enemyHealthProgress: number;

    public constructor(
        phase: EBattleUiPhase,
        activeSide: EBattleSide,
        visible: boolean,
        playerCurrentHealth: number,
        playerMaxHealth: number,
        playerHealthProgress: number,
        enemyCurrentHealth: number,
        enemyMaxHealth: number,
        enemyHealthProgress: number,
    ) {
        this.phase = phase;
        this.activeSide = activeSide;
        this.visible = visible;
        this.playerCurrentHealth = playerCurrentHealth;
        this.playerMaxHealth = playerMaxHealth;
        this.playerHealthProgress = playerHealthProgress;
        this.enemyCurrentHealth = enemyCurrentHealth;
        this.enemyMaxHealth = enemyMaxHealth;
        this.enemyHealthProgress = enemyHealthProgress;
    }
}
