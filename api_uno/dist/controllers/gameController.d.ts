import { Request, Response } from "express";
export declare class GameController {
    private gameService;
    constructor();
    create(req: Request, res: Response): Promise<void>;
    getById(req: Request, res: Response): Promise<void>;
    update(req: Request, res: Response): Promise<void>;
    delete(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=gameController.d.ts.map