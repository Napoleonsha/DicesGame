import { HierarchicalContext } from "./HierarchicalContext";

export class Global {
    private static _context: HierarchicalContext;

    public static init(globalContext: HierarchicalContext) : boolean {
        if(!this._context){
            this._context = globalContext;
            return true;
        }
        return false;
    }
}
