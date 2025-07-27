import { Request, Response } from "express";
export declare class ScoreController {
    private scoreService;
    constructor();
    create(req: Request, res: Response): Promise<void>;
    getById(req: Request, res: Response): Promise<void>;
    update(req: Request, res: Response): Promise<void>;
    delete(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=scoreController.d.ts.map