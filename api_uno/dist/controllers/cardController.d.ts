import { Request, Response } from "express";
export declare class CardController {
    private cardService;
    constructor();
    create(req: Request, res: Response): Promise<void>;
    getById(req: Request, res: Response): Promise<void>;
    update(req: Request, res: Response): Promise<void>;
    delete(req: Request, res: Response): Promise<void>;
}
//# sourceMappingURL=cardController.d.ts.map