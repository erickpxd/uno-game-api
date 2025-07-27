import { Card } from "../types";
export declare class CardService {
    private cardRepository;
    private gameRepository;
    constructor();
    createCard(cardData: Omit<Card, "id" | "createdAt">): Promise<Card>;
    getCardById(id: string): Promise<any>;
    updateCard(id: string, cardData: Omit<Card, "id" | "createdAt">): Promise<Card>;
    deleteCard(id: string): Promise<void>;
    getCardsByGameId(gameId: string): Promise<Card[]>;
}
//# sourceMappingURL=cardService.d.ts.map