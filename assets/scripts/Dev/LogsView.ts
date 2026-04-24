import { _decorator, Component, RichText } from "cc";
import { Logger } from "./Logger";
const { ccclass, property } = _decorator;

@ccclass("LogsView")
export class LogsView extends Component {
    @property(RichText)
    private logLabel: RichText | null = null;

    onLoad() {
        Logger.view = this.logLabel;
        Logger.log("Logger ready");
    }

    onDestroy() {
        if (Logger.view === this.logLabel) {
            Logger.view = null;
        }
    }
}
