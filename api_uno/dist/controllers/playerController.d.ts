import { Request, Response } from "express";
export declare class PlayerController {
    private playerService;
    constructor();
    create(req: Request, res: Response): Promise<void>;
    getById(req: Request, res: Response): Promise<void>;
    update(req: Request, res: Response): Promise<void>;
    delete(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=playerController.d.ts.map