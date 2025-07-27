import { Card } from "../types";
export declare class CardRepository {
    create(cardData: Omit<Card, "id" | "createdAt">): Promise<Card>;
    findById(id: string): Promise<any>;
    update(id: string, cardData: Omit<Card, "id" | "createdAt">): Promise<Card>;
    delete(id: string): Promise<void>;
    findByGameId(gameId: string): Promise<Card[]>;
}
//# sourceMappingURL=cardRepository.d.ts.map