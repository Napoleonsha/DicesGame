import { EGlobalScene } from "./Constants/EGlobalScene";
import { HierarchicalContext } from "./HierarchicalContext";

export class GlobalLoopContext extends HierarchicalContext {
    private _onOpenScene: ((scene: EGlobalScene) => void) | null = null;
    
    setOpenSceneHandler(handler: (scene: EGlobalScene) => void): void {
        this._onOpenScene = handler;
    }

    removeOpenSceneHandler(): void {
        this._onOpenScene = null;
    }
    
    openScene(scene: EGlobalScene): void {
        console.log(`[GlobalLoopContext] Opening scene: ${scene}`);
        
        this._onOpenScene?.(scene);
        
        this.register('currentScene', scene);
    }
}
