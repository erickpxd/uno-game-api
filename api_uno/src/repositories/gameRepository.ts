import { CardPosition, GameStatus } from "@prisma/client";
import { prisma } from "../database/client";
import { Game } from "../types";

export class GameRepository {
  async create(gameData: Omit<Game, "id" | "createdAt">): Promise<Game> {
    return await prisma.game.create({
      data: {
        title: gameData.title,
        status: (gameData.status as string).toUpperCase() as GameStatus,
        maxPlayers: gameData.maxPlayers,
      },
    });
  }

  async findById(id: string): Promise<any> {
    return await prisma.game.findUnique({
      where: { id },
      include: {
        cards: true,
        scores: {
          include: {
            player: true,
          },
        },
      },
    });
  }

  async update(
    id: string,
    gameData: Omit<Game, "id" | "createdAt">
  ): Promise<Game> {
    return await prisma.game.update({
      where: { id },
      data: {
        title: gameData.title,
        status: (gameData.status as string).toUpperCase() as GameStatus,
        maxPlayers: gameData.maxPlayers,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.game.delete({
      where: { id },
    });
  }

  async findAll(): Promise<Game[]> {
    return await prisma.game.findMany();
  }

  // Funcionalidades específicas do jogo UNO
  async joinGame(gameId: string, playerId: string) {
    // Verificar se o jogo existe e não está cheio
    const game = await prisma.game.findUnique({
      where: { id: gameId },
      include: { scores: true },
    });

    if (!game) {
      throw new Error("Jogo não encontrado");
    }

    if (game.status === "FINISHED") {
      throw new Error("Não é possível juntar-se a um jogo finalizado");
    }

    if (game.scores.length >= game.maxPlayers) {
      throw new Error("Jogo já está cheio");
    }

    // Verificar se o jogador já está no jogo
    const existingScore = await prisma.score.findUnique({
      where: {
        playerId_gameId: {
          playerId,
          gameId,
        },
      },
    });

    if (existingScore) {
      throw new Error("Jogador já está no jogo");
    }

    // Adicionar jogador ao jogo
    const score = await prisma.score.create({
      data: {
        playerId,
        gameId,
        score: 0,
        position: game.scores.length,
      },
      include: {
        player: true,
      },
    });

    // Criar estado inicial do jogador no jogo
    await prisma.gameState.create({
      data: {
        gameId,
        playerId,
        handSize: 0,
      },
    });

    return score;
  }

  async startGame(gameId: string) {
    const game = await prisma.game.findUnique({
      where: { id: gameId },
      include: { scores: true },
    });

    if (!game) {
      throw new Error("Jogo não encontrado");
    }

    if (game.scores.length < 2) {
      throw new Error("Mínimo de 2 jogadores necessário para iniciar");
    }

    if (game.status === "ACTIVE") {
      throw new Error("Jogo já foi iniciado");
    }

    // Atualizar status para ativo
    const updatedGame = await prisma.game.update({
      where: { id: gameId },
      data: { status: "ACTIVE" },
      include: { scores: { include: { player: true } } },
    });

    // Distribuir cartas iniciais
    await this.dealInitialCards(gameId);

    return updatedGame;
  }

  async leaveGame(gameId: string, playerId: string) {
    const score = await prisma.score.findUnique({
      where: {
        playerId_gameId: {
          playerId,
          gameId,
        },
      },
    });

    if (!score) {
      throw new Error("Jogador não está no jogo");
    }

    // Remover cartas do jogador
    await prisma.card.deleteMany({
      where: {
        gameId,
        playerId,
      },
    });

    // Remover estado do jogador
    await prisma.gameState.deleteMany({
      where: {
        gameId,
        playerId,
      },
    });

    // Remover pontuação
    await prisma.score.delete({
      where: {
        playerId_gameId: {
          playerId,
          gameId,
        },
      },
    });

    // Verificar se ainda há jogadores no jogo
    const remainingPlayers = await prisma.score.count({
      where: { gameId },
    });

    if (remainingPlayers === 0) {
      // Se não há mais jogadores, cancelar o jogo
      await prisma.game.update({
        where: { id: gameId },
        data: { status: "CANCELLED" },
      });
    }

    return { message: "Jogador removido do jogo" };
  }

  async endGame(gameId: string, winnerId?: string) {
    const updatedGame = await prisma.game.update({
      where: { id: gameId },
      data: {
        status: "FINISHED",
        updatedAt: new Date(),
      },
      include: {
        scores: {
          include: { player: true },
          orderBy: { score: "asc" },
        },
      },
    });

    return updatedGame;
  }

  async getGameState(gameId: string) {
    const game = await prisma.game.findUnique({
      where: { id: gameId },
      include: {
        scores: {
          include: { player: true },
        },
        cards: {
          where: { position: "DISCARD" },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        gameStates: {
          include: { player: true },
        },
      },
    });

    if (!game) {
      throw new Error("Jogo não encontrado");
    }

    return {
      game,
      playerCount: game.scores.length,
      isActive: game.status === "ACTIVE",
      isWaiting: game.status === "WAITING",
      isFinished: game.status === "FINISHED",
      topCard: game.cards[0] || null,
      players: game.gameStates,
    };
  }

  async getGamePlayers(gameId: string) {
    const players = await prisma.score.findMany({
      where: { gameId },
      include: {
        player: true,
        game: {
          include: {
            gameStates: {
              where: { playerId: { in: [] } }, // Será preenchido dinamicamente
            },
          },
        },
      },
      orderBy: { position: "asc" },
    });

    return players.map((score: any) => ({
      id: score.player.id,
      name: score.player.name,
      score: score.score,
      position: score.position,
      joinedAt: score.createdAt,
    }));
  }

  async getCurrentPlayer(gameId: string) {
    const game = await prisma.game.findUnique({
      where: { id: gameId },
      include: {
        scores: {
          include: { player: true },
          orderBy: { position: "asc" },
        },
      },
    });

    if (!game || game.scores.length === 0) {
      throw new Error("Nenhum jogador encontrado no jogo");
    }

    const currentPlayerIndex = game.currentTurn % game.scores.length;
    return game.scores[currentPlayerIndex]?.player;
  }

  async drawCard(gameId: string, playerId: string) {
    // Verificar se é o turno do jogador
    const game = await prisma.game.findUnique({
      where: { id: gameId },
      include: { scores: { orderBy: { position: "asc" } } },
    });

    if (!game || game.status !== "ACTIVE") {
      throw new Error("Jogo não está ativo");
    }

    // Verificar se é o turno do jogador
    const currentPlayerIndex = game.currentTurn % game.scores.length;
    const currentPlayerId = game.scores[currentPlayerIndex]?.playerId;

    if (currentPlayerId !== playerId) {
      throw new Error("Não é o seu turno");
    }

    // Verificar se há cartas no deck
    const deckCards = await prisma.card.findMany({
      where: {
        gameId,
        position: "DECK" as CardPosition,
        playerId: null,
      },
    });

    if (deckCards.length === 0) {
      // Se não há cartas no deck, embaralhar pilha de descarte
      await this.reshuffleDeck(gameId);
    }

    // Pegar uma carta do deck
    const cardToDraw = await prisma.card.findFirst({
      where: {
        gameId,
        position: "DECK" as CardPosition,
        playerId: null,
      },
    });

    if (!cardToDraw) {
      throw new Error("Não há cartas disponíveis para comprar");
    }

    // Mover carta para a mão do jogador
    const drawnCard = await prisma.card.update({
      where: { id: cardToDraw.id },
      data: {
        playerId,
        position: "HAND",
      },
    });

    // Atualizar estado do jogador
    await prisma.gameState.update({
      where: {
        gameId_playerId: {
          gameId,
          playerId,
        },
      },
      data: {
        hasDrawn: true,
        handSize: { increment: 1 },
      },
    });

    return drawnCard;
  }

  async getCurrentScores(gameId: string) {
    const scores = await prisma.score.findMany({
      where: { gameId },
      include: { player: true },
      orderBy: { score: "desc" },
    });

    return scores.map((score: any) => ({
      playerId: score.playerId,
      playerName: score.player.name,
      score: score.score,
      position: score.position,
    }));
  }

  async playCard(
    gameId: string,
    playerId: string,
    cardId: string,
    chosenColor?: string
  ) {
    // Verificar se a carta pertence ao jogador
    const card = await prisma.card.findFirst({
      where: {
        id: cardId,
        gameId,
        playerId,
        position: "HAND",
      },
    });

    if (!card) {
      throw new Error("Carta não encontrada na mão do jogador");
    }

    // Verificar se é o turno do jogador
    const game = await prisma.game.findUnique({
      where: { id: gameId },
      include: { scores: { orderBy: { position: "asc" } } },
    });

    if (!game || game.status !== "ACTIVE") {
      throw new Error("Jogo não está ativo");
    }

    const currentPlayerIndex = game.currentTurn % game.scores.length;
    const currentPlayerId = game.scores[currentPlayerIndex]?.playerId;

    if (currentPlayerId !== playerId) {
      throw new Error("Não é o seu turno");
    }

    // Mover carta para pilha de descarte
    const playedCard = await prisma.card.update({
      where: { id: cardId },
      data: {
        position: "DISCARD",
        playerId: null,
      },
    });

    // Registrar a jogada no histórico
    await prisma.playedCard.create({
      data: {
        gameId,
        playerId,
        cardId,
        turnNumber: game.currentTurn,
        chosenColor: chosenColor as any,
      },
    });

    // Atualizar estado do jogador
    await prisma.gameState.update({
      where: {
        gameId_playerId: {
          gameId,
          playerId,
        },
      },
      data: {
        hasPlayed: true,
        handSize: { decrement: 1 },
        chosenColor: chosenColor as any,
      },
    });

    // Atualizar carta no topo da pilha
    await prisma.game.update({
      where: { id: gameId },
      data: {
        topCardId: cardId,
        currentTurn: { increment: 1 },
      },
    });

    return {
      message: "Carta jogada com sucesso",
      playedCard,
      chosenColor,
    };
  }

  async getPlayerHand(gameId: string, playerId: string) {
    const cards = await prisma.card.findMany({
      where: {
        gameId,
        playerId,
        position: "HAND",
      },
      orderBy: { createdAt: "asc" },
    });

    return cards;
  }

  async checkGameEnd(gameId: string) {
    // Get all cards in players' hands for this game
    const cardsInHands = await prisma.card.findMany({
      where: {
        gameId,
        position: "HAND",
        playerId: { not: null },
      },
    });

    // Group cards by player to check if any player has no cards
    const playerCardCounts = new Map<string, number>();
    
    // Get all players in the game
    const players = await prisma.score.findMany({
      where: { gameId },
      select: { playerId: true },
    });

    // Initialize all players with 0 cards
    players.forEach(player => {
      playerCardCounts.set(player.playerId, 0);
    });

    // Count cards for each player
    cardsInHands.forEach(card => {
      if (card.playerId) {
        const currentCount = playerCardCounts.get(card.playerId) || 0;
        playerCardCounts.set(card.playerId, currentCount + 1);
      }
    });

    // Check if any player has 0 cards (game ended)
    const gameEnded = Array.from(playerCardCounts.values()).some(count => count === 0);

    return { gameEnded };
  }


  // Métodos auxiliares
  private async dealInitialCards(gameId: string) {
    const players = await prisma.score.findMany({
      where: { gameId },
      orderBy: { position: "asc" },
    });

    const colors: any[] = ["RED", "BLUE", "GREEN", "YELLOW"];
    const values: any[] = [
      "ZERO",
      "ONE",
      "TWO",
      "THREE",
      "FOUR",
      "FIVE",
      "SIX",
      "SEVEN",
      "EIGHT",
      "NINE",
    ];

    // Criar deck completo primeiro
    await this.createFullDeck(gameId);

    // Distribuir 7 cartas para cada jogador
    for (const player of players) {
      for (let i = 0; i < 7; i++) {
        const deckCard = await prisma.card.findFirst({
          where: {
            gameId,
            position: "DECK" as CardPosition,
            playerId: null,
          },
        });

        if (deckCard) {
          await prisma.card.update({
            where: { id: deckCard.id },
            data: {
              playerId: player.playerId,
              position: "HAND",
            },
          });
        }
      }

      // Atualizar estado do jogador
      await prisma.gameState.update({
        where: {
          gameId_playerId: {
            gameId,
            playerId: player.playerId,
          },
        },
        data: { handSize: 7 },
      });
    }

    // Virar primeira carta para pilha de descarte
    const firstDiscardCard = await prisma.card.findFirst({
      where: {
        gameId,
        position: "DECK",
        playerId: null,
      },
    });

    if (firstDiscardCard) {
      await prisma.card.update({
        where: { id: firstDiscardCard.id },
        data: { position: "DISCARD" },
      });

      await prisma.game.update({
        where: { id: gameId },
        data: { topCardId: firstDiscardCard.id },
      });
    }
  }

  private async createFullDeck(gameId: string) {
    const colors: any[] = ["RED", "BLUE", "GREEN", "YELLOW"];
    const numbers: any[] = [
      "ZERO",
      "ONE",
      "TWO",
      "THREE",
      "FOUR",
      "FIVE",
      "SIX",
      "SEVEN",
      "EIGHT",
      "NINE",
    ];
    const specials: any[] = ["SKIP", "REVERSE", "DRAW_TWO"];

    const cardsToCreate = [];

    // Cartas numeradas (2 de cada, exceto 0)
    for (const color of colors) {
      // Um zero por cor
      cardsToCreate.push({
        gameId,
        color,
        value: "ZERO",
        position: "DECK",
      });

      // Duas cartas de cada número (1-9)
      for (let i = 1; i < numbers.length; i++) {
        cardsToCreate.push({
          gameId,
          color,
          value: numbers[i],
          position: "DECK",
        });
        cardsToCreate.push({
          gameId,
          color,
          value: numbers[i],
          position: "DECK",
        });
      }

      // Duas cartas especiais por cor
      for (const special of specials) {
        cardsToCreate.push({
          gameId,
          color,
          value: special,
          position: "DECK",
        });
        cardsToCreate.push({
          gameId,
          color,
          value: special,
          position: "DECK",
        });
      }
    }

    // Cartas coringas (4 de cada)
    for (let i = 0; i < 4; i++) {
      cardsToCreate.push({
        gameId,
        color: "WILD",
        value: "WILD",
        position: "DECK",
      });
      cardsToCreate.push({
        gameId,
        color: "WILD",
        value: "WILD_DRAW_FOUR",
        position: "DECK",
      });
    }

    // Criar todas as cartas
    await prisma.card.createMany({
      data: cardsToCreate.map((card) => ({
        ...card,
        position: card.position as CardPosition,
      })),
    });

    // Embaralhar o deck (atualizar ordem aleatoriamente)
    await this.shuffleDeck(gameId);
  }

  private async shuffleDeck(gameId: string) {
    const deckCards = await prisma.card.findMany({
      where: { gameId, position: "DECK" },
    });

    // Embaralhar usando algoritmo Fisher-Yates
    for (let i = deckCards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tempCreatedAt = deckCards[i]?.createdAt;

      await prisma.card.update({
        where: { id: deckCards[i]?.id },
        data: { updatedAt: deckCards[j]?.createdAt },
      });

      await prisma.card.update({
        where: { id: deckCards[j]?.id },
        data: { updatedAt: tempCreatedAt },
      });
    }
  }

  private async reshuffleDeck(gameId: string) {
    // Pegar todas as cartas da pilha de descarte exceto a do topo
    const discardCards = await prisma.card.findMany({
      where: {
        gameId,
        position: "DISCARD",
      },
      orderBy: { createdAt: "desc" },
      skip: 1, // Pular a carta do topo
    });

    // Mover cartas de volta para o deck
    await prisma.card.updateMany({
      where: {
        id: { in: discardCards.map((card: any) => card.id) },
      },
      data: { position: "DECK" },
    });

    // Embaralhar novamente
    await this.shuffleDeck(gameId);
  }
}
