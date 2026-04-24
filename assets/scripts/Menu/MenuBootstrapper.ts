import { _decorator } from "cc";
import { BaseSceneBootstrapper } from "../Global/BaseSceneBootstrapper";
import { MenuLoop } from "./MenuLoop";
import { MenuData } from "./MenuData";
import { MenuView } from "./MenuView";
import { IReadonlyEvent } from "../CustomEvent";
import { EGlobalScene } from "../Global/Constants/EGlobalScene";
import { HierarchicalContext } from "../Global/HierarchicalContext";
const { ccclass, property } = _decorator;

@ccclass("MenuBootstrapper")
export class MenuBootstrapper extends BaseSceneBootstrapper<MenuLoop, MenuData> {

    @property(MenuView)
    private menuView: MenuView = null;

    protected createFSM(context: HierarchicalContext): MenuLoop {
        const fsm = new MenuLoop();
        fsm.execute(context);
        return fsm;
    }
    
    protected initContext(context: HierarchicalContext) {
        context.register(this.menuView);
    }

    protected getNavigationEvent(): IReadonlyEvent<[EGlobalScene]> | null {
        return this.menuView.onSetSceneClicked;
    }
}
