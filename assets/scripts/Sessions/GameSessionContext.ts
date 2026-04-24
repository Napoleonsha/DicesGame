import { HierarchicalContext } from "../Global/HierarchicalContext";
import { GameSessionView } from "./GameSessionView";
import { PlayerProfile } from "../Player/PlayerProfile";

export class GameSessionContext extends HierarchicalContext {
    private readonly playerProfile: PlayerProfile;

    constructor(parent: HierarchicalContext, view?: GameSessionView) {
        super(parent);
        this.playerProfile = new PlayerProfile();
        this.register(this.playerProfile);
        if (view) {
            this.setView(view);
        }
    }
    
    setView(view: GameSessionView): void {
        this.register(view);
    }
    
    getView(): GameSessionView | null {
        return this.resolve(GameSessionView);
    }

    getPlayerProfile(): PlayerProfile {
        return this.playerProfile;
    }
}
