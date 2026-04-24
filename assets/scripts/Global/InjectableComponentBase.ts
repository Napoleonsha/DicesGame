import { _decorator, Component } from "cc";
import { HierarchicalContext } from "./HierarchicalContext";
const { ccclass } = _decorator;


@ccclass("InjectableComponentBase")
export abstract class InjectableComponentBase extends Component {
    public inject(context: HierarchicalContext) {

    }
}
