import { _decorator, Component, director, Node, Prefab } from "cc";
import { GlobalLoop } from "./GlobalLoop";
import { DiceProvider } from "../Dices/Runtime/DiceProvider";
import { Global } from "./Global";
import { HierarchicalContext } from "./HierarchicalContext";
import { PlayerProfile } from "../Player/PlayerProfile";
const { ccclass, property } = _decorator;

@ccclass("GlobalEntryPoint")
export class GlobalEntryPoint extends Component {

    @property(Prefab)
    diceConfig: Prefab | null = null;

    onLoad() {
        const globalContext = new HierarchicalContext();
        if(Global.init(globalContext)){
            globalContext.register(this.diceProviderFactory());
            globalContext.register(new PlayerProfile());
    
            const globalLoopContext = globalContext.createChild();
            const globalLoop = new GlobalLoop();
            globalLoop.execute(globalLoopContext);
        }
    }

    // TODO Maybe create diceProvider on every scene from global diceConfig
    // cause on each scene it can be a different diceProvider implementation
    private diceProviderFactory() {
        const diceProvider = new DiceProvider();

        if (this.diceConfig) {
            diceProvider.loadConfig(this.diceConfig);
        }

        return diceProvider;
    }
}
