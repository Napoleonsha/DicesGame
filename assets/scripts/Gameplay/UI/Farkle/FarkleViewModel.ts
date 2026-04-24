export class FarkleViewModel {
    public static readonly Initial = new FarkleViewModel(
        "",
        "Total: 0",
        false,
        false,
        false,
        false,
        false,
        false,
        0,
    );

    public readonly currentScoreText: string;
    public readonly totalScoreText: string;
    public readonly mainUiVisible: boolean;
    public readonly scoreVisible: boolean;
    public readonly rollVisible: boolean;
    public readonly scoreActionsVisible: boolean;
    public readonly scoreActionsInteractable: boolean;
    public readonly popupVisible: boolean;
    public readonly selectedScoreValue: number;

    public constructor(
        currentScoreText: string,
        totalScoreText: string,
        mainUiVisible: boolean,
        scoreVisible: boolean,
        rollVisible: boolean,
        scoreActionsVisible: boolean,
        scoreActionsInteractable: boolean,
        popupVisible: boolean,
        selectedScoreValue: number,
    ) {
        this.currentScoreText = currentScoreText;
        this.totalScoreText = totalScoreText;
        this.mainUiVisible = mainUiVisible;
        this.scoreVisible = scoreVisible;
        this.rollVisible = rollVisible;
        this.scoreActionsVisible = scoreActionsVisible;
        this.scoreActionsInteractable = scoreActionsInteractable;
        this.popupVisible = popupVisible;
        this.selectedScoreValue = selectedScoreValue;
    }
}
