import { prisma } from "../database/client";
import { CardColor, CardValue, CardPosition, MoveType, GameStatus } from "@prisma/client";
import { logInfo, logError } from "../utils/logger";

export interface DealCardsRequest {
  players: string[];
  cardsPerPlayer: number;
}

export interface PlayCardRequest {
  player: string;
  cardPlayed: string;
}

export interface SayUnoRequest {
  player: string;
  action: string;
}

export interface ChallengeRequest {
  challenger: string;
  challengedPlayer: string;
}

export interface GameStatusResponse {
  currentPlayer: string;
  topCard: string;
  hands: Record<string, string[]>;
  turnHistory: Array<{
    player: string;
    action: string;
  }>;
}

export interface PlayerHandResponse {
  player: string;
  hand: string[];
}

export interface GameHistoryResponse {
  history: Array<{
    player: string;
    action: string;
  }>;
}

export interface ScoresResponse {
  scores: Record<string, number>;
}

export class UnoGameService {
  /**
   * 1. Distribuição de cartas aos jogadores
   */
  static async dealCards(gameId: string, request: DealCardsRequest): Promise<any> {
    try {
      const { players, cardsPerPlayer } = request;
      
      // Verificar se o jogo existe e está ativo
      const game = await prisma.game.findUnique({
        where: { id: gameId },
        include: { 
          cards: true,
          gameStates: {
            include: {
              player: true
            }
          }
        }
      });

      if (!game) {
        throw new Error("Game not found");
      }

      if (game.status !== GameStatus.ACTIVE) {
        throw new Error("Game is not active");
      }

      // Verificar quais jogadores realmente estão na partida
      const playersInGame = game.gameStates.map(gs => gs.player.name);
      console.log(`Jogadores no jogo (GameState): ${playersInGame.join(', ')}`);
      console.log(`Jogadores solicitados: ${players.join(', ')}`);
      
      // Filtrar apenas os jogadores que estão na partida
      const validPlayers = players.filter(playerName => 
        playersInGame.includes(playerName)
      );

      console.log(`Jogadores válidos encontrados: ${validPlayers.join(', ')}`);

      if (validPlayers.length === 0) {
        console.error(`Nenhum jogador válido encontrado. Jogadores no jogo: ${playersInGame.join(', ')}, Jogadores solicitados: ${players.join(', ')}`);
        throw new Error("No valid players found in the game");
      }

      console.log(`Distribuindo cartas para jogadores na partida: ${validPlayers.join(', ')}`);

      // Gerar baralho completo de UNO
      const deck = this.generateUnoDeck();
      
      // Distribuir cartas recursivamente apenas para jogadores válidos
      const playerHands = this.distributeCardsRecursively(validPlayers, cardsPerPlayer, deck);
      
      // Salvar cartas no banco de dados
      await this.savePlayerHands(gameId, playerHands, game.gameStates);
      
      // Definir carta inicial na pilha de descarte (vamos criar uma carta real)
      const topCardData = deck[deck.length - 1];
      if (!topCardData) {
        throw new Error("No cards available in deck");
      }
      
      // Criar a carta do topo no banco
      const topCard = await prisma.card.create({
        data: {
          color: topCardData.color,
          value: topCardData.value,
          gameId,
          position: CardPosition.DISCARD
        }
      });
      
      // Definir o primeiro jogador como jogador atual
      const firstPlayer = game.gameStates[0]?.player;
      await prisma.game.update({
        where: { id: gameId },
        data: { 
          topCardId: topCard.id,
          status: GameStatus.ACTIVE,
          currentPlayerId: firstPlayer?.id || null,
          turnNumber: 1
        }
      });

      // Registrar movimento
      if (!players[0]) {
        throw new Error("No players available");
      }
      
      await this.recordGameMove(gameId, players[0], MoveType.DEAL_CARDS, 
        `Dealt ${cardsPerPlayer} cards to ${players.length} players`);

      return {
        message: "Cards dealt successfully.",
        players: playerHands
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to deal cards: ${errorMessage}`);
    }
  }

  /**
   * 2. Verificar se uma carta pode ser jogada
   */
  static async playCard(gameId: string, request: PlayCardRequest): Promise<any> {
    try {
      const { player, cardPlayed } = request;
      
      // Verificar se é o turno do jogador
      const game = await prisma.game.findUnique({
        where: { id: gameId },
        include: { 
          topCard: true, 
          gameStates: {
            include: { player: true }
          }
        }
      });

      if (!game) {
        throw new Error("Game not found");
      }

      // Encontrar o jogador pelo nome
      const playerInGame = game.gameStates.find(gs => gs.player.name === player);
      if (!playerInGame) {
        throw new Error("Player not found in game");
      }

      if (game.currentPlayerId !== playerInGame.playerId) {
        throw new Error("Not your turn");
      }

      // Verificar se a carta é válida
      const isValidCard = this.isValidCardPlay(cardPlayed, game.topCard);
      
      if (!isValidCard) {
        return {
          message: "Invalid card. Please play a card that matches the top card on the discard pile.",
          success: false
        };
      }

      // Mover carta para pilha de descarte
      await this.moveCardToDiscard(gameId, player, cardPlayed);
      
      // Atualizar carta do topo
      await prisma.game.update({
        where: { id: gameId },
        data: { topCardId: cardPlayed }
      });

      // Determinar próximo jogador
      const nextPlayer = await this.getNextPlayer(gameId, player);
      
      // Registrar movimento
      await this.recordGameMove(gameId, player, MoveType.PLAY_CARD, 
        `Played ${cardPlayed}`);

      return {
        message: "Card played successfully.",
        nextPlayer: nextPlayer,
        success: true
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to play card: ${errorMessage}`);
    }
  }

  /**
   * 3. Comprar carta quando não pode jogar
   */
  static async drawCard(gameId: string, player: string): Promise<any> {
    try {
      // Verificar se é o turno do jogador
      const game = await prisma.game.findUnique({
        where: { id: gameId },
        include: { 
          currentPlayer: true,
          gameStates: {
            include: { player: true }
          }
        }
      });

      if (!game) {
        throw new Error("Game not found");
      }

      // Encontrar o jogador pelo nome
      const playerInGame = game.gameStates.find(gs => gs.player.name === player);
      if (!playerInGame) {
        throw new Error("Player not found in game");
      }

      if (game.currentPlayerId !== playerInGame.playerId) {
        throw new Error("Not your turn");
      }

      // Comprar carta do baralho
      const drawnCard = await this.drawCardFromDeck(gameId, player);
      
      // Registrar movimento
      await this.recordGameMove(gameId, player, MoveType.DRAW_CARD, 
        `Drew a card from the deck`);

      return {
        message: `${player} drew a card from the deck.`,
        cardDrawn: drawnCard
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to draw card: ${errorMessage}`);
    }
  }

  /**
   * 4. Dizer UNO
   */
  static async sayUno(gameId: string, request: SayUnoRequest): Promise<any> {
    try {
      const { player, action } = request;
      
      if (action !== "Say UNO") {
        throw new Error("Invalid action");
      }

      // Verificar se o jogador tem apenas uma carta
      const playerState = await prisma.gameState.findFirst({
        where: { gameId, playerId: player }
      });

      if (!playerState || playerState.handSize !== 1) {
        throw new Error("You can only say UNO when you have 1 card left");
      }

      // Marcar que disse UNO
      await prisma.gameState.update({
        where: { id: playerState.id },
        data: { saidUno: true }
      });

      // Registrar movimento
      await this.recordGameMove(gameId, player, MoveType.SAY_UNO, 
        `Said UNO`);

      return {
        message: `${player} said UNO successfully.`
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to say UNO: ${errorMessage}`);
    }
  }

  /**
   * 5. Desafiar jogador por não dizer UNO
   */
  static async challengePlayer(gameId: string, request: ChallengeRequest): Promise<any> {
    try {
      const { challenger, challengedPlayer } = request;
      
      // Verificar se o jogador desafiado tem apenas uma carta
      const challengedState = await prisma.gameState.findFirst({
        where: { gameId, playerId: challengedPlayer }
      });

      if (!challengedState || challengedState.handSize !== 1) {
        throw new Error("Challenge failed. Player does not have 1 card left.");
      }

      // Verificar se disse UNO
      if (challengedState.saidUno) {
        return {
          message: "Challenge failed. Player said UNO on time.",
          success: false
        };
      }

      // Aplicar penalidade: comprar 2 cartas
      await this.drawMultipleCards(gameId, challengedPlayer, 2);
      
      // Determinar próximo jogador
      const nextPlayer = await this.getNextPlayer(gameId, challenger);
      
      // Registrar movimento
      await this.recordGameMove(gameId, challenger, MoveType.CHALLENGE, 
        `Challenged ${challengedPlayer} for not saying UNO`);

      return {
        message: `Challenge successful. ${challengedPlayer} forgot to say UNO and draws 2 cards.`,
        nextPlayer: nextPlayer,
        success: true
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Challenge failed: ${errorMessage}`);
    }
  }

  /**
   * 6. Finalizar turno do jogador
   */
  static async endPlayerTurn(gameId: string, player: string): Promise<any> {
    try {
      // Verificar se é o turno do jogador
      const game = await prisma.game.findUnique({
        where: { id: gameId },
        include: { 
          gameStates: {
            include: { player: true }
          }
        }
      });

      if (!game) {
        throw new Error("Game not found");
      }

      // Encontrar o jogador pelo nome
      const playerInGame = game.gameStates.find(gs => gs.player.name === player);
      if (!playerInGame) {
        throw new Error("Player not found in game");
      }

      if (game.currentPlayerId !== playerInGame.playerId) {
        throw new Error("Not your turn");
      }

      // Determinar próximo jogador
      const nextPlayer = await this.getNextPlayer(gameId, player);
      
      // Atualizar jogo
      await prisma.game.update({
        where: { id: gameId },
        data: { 
          currentPlayerId: nextPlayer,
          turnNumber: game.turnNumber + 1
        }
      });

      // Resetar estado do jogador atual
      await prisma.gameState.updateMany({
        where: { gameId, playerId: player },
        data: { 
          hasDrawn: false,
          hasPlayed: false
        }
      });

      return {
        message: `${player}'s turn ended. Next player: ${nextPlayer}`
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to end turn: ${errorMessage}`);
    }
  }

  /**
   * 7. Verificar fim do jogo
   */
  static async checkGameEnd(gameId: string): Promise<any> {
    try {
      // Verificar se algum jogador não tem cartas
      const playersWithCards = await prisma.gameState.findMany({
        where: { gameId, handSize: { gt: 0 } }
      });

      if (playersWithCards.length === 1) {
        // Jogo acabou - calcular pontuações
        const winner = playersWithCards[0];
        const scores = await this.calculateFinalScores(gameId);
        
        // Finalizar jogo
        await prisma.game.update({
          where: { id: gameId },
          data: { status: GameStatus.FINISHED }
        });

        if (!winner) {
          throw new Error("No winner found");
        }

        // Registrar movimento
        await this.recordGameMove(gameId, winner.playerId, MoveType.GAME_END, 
          `Won the game`);

        return {
          message: `${winner.playerId} has won the game!`,
          scores: scores
        };
      }

      return null; // Jogo continua
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to check game end: ${errorMessage}`);
    }
  }

  /**
   * 8. Verificar status atual do jogo
   */
  static async getGameStatus(gameId: string): Promise<GameStatusResponse> {
    try {
      const game = await prisma.game.findUnique({
        where: { id: gameId },
        include: {
          topCard: true,
          gameStates: { include: { player: true } },
          gameMoves: { 
            orderBy: { timestamp: 'desc' },
            take: 10,
            include: { player: true }
          }
        }
      });

      if (!game) {
        throw new Error("Game not found");
      }

      // Obter mãos dos jogadores
      const hands: Record<string, string[]> = {};
      for (const state of game.gameStates) {
        const playerCards = await prisma.card.findMany({
          where: { gameId, playerId: state.playerId, position: CardPosition.HAND }
        });
        hands[state.player.username] = playerCards.map(card => 
          `${card.color} ${card.value}`
        );
      }

      // Obter histórico de turnos
      const turnHistory = game.gameMoves.map(move => ({
        player: move.player.username,
        action: move.description
      }));

      return {
        currentPlayer: game.currentPlayerId || "Unknown",
        topCard: game.topCard ? `${game.topCard.color} ${game.topCard.value}` : "None",
        hands,
        turnHistory
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to get game status: ${errorMessage}`);
    }
  }

  /**
   * 9. Ver cartas do jogador
   */
  static async getPlayerHand(gameId: string, player: string): Promise<PlayerHandResponse> {
    try {
      const playerCards = await prisma.card.findMany({
        where: { gameId, playerId: player, position: CardPosition.HAND }
      });

      return {
        player,
        hand: playerCards.map(card => `${card.color} ${card.value}`)
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to get player hand: ${errorMessage}`);
    }
  }

  /**
   * 10. Ver histórico de movimentos
   */
  static async getGameHistory(gameId: string): Promise<GameHistoryResponse> {
    try {
      const moves = await prisma.gameMove.findMany({
        where: { gameId },
        orderBy: { timestamp: 'asc' },
        include: { player: true }
      });

      return {
        history: moves.map(move => ({
          player: move.player.username,
          action: move.description
        }))
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to get game history: ${errorMessage}`);
    }
  }

  /**
   * 11. Ver pontuações atuais
   */
  static async getCurrentScores(gameId: string): Promise<ScoresResponse> {
    try {
      const scores = await prisma.score.findMany({
        where: { gameId },
        include: { player: true }
      });

      const scoreMap: Record<string, number> = {};
      scores.forEach(score => {
        scoreMap[score.player.username] = score.score;
      });

      return { scores: scoreMap };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to get scores: ${errorMessage}`);
    }
  }

  /**
   * Entrar em um jogo (usuário autenticado)
   */
  static async joinGame(gameId: string, userId: string, playerName: string): Promise<any> {
    try {
      // Verificar se o jogo existe
      const game = await prisma.game.findUnique({
        where: { id: gameId }
      });

      if (!game) {
        throw new Error("Game not found");
      }

      if (game.status !== "WAITING") {
        throw new Error("Game is not in WAITING status");
      }

      // Criar ou atualizar GameState para o jogador
      console.log(`Criando GameState para jogador: ${playerName} (userId: ${userId}) no jogo: ${gameId}`);
      
      const gameState = await prisma.gameState.upsert({
        where: {
          gameId_playerId: {
            gameId: gameId,
            playerId: userId
          }
        },
        update: {
          handSize: 0,
          hasDrawn: false,
          hasPlayed: false,
          saidUno: false,
          mustDrawCards: 0,
          mustSkipTurn: false,
          chosenColor: null,
          lastActivity: new Date()
        },
        create: {
          gameId: gameId,
          playerId: userId,
          handSize: 0,
          hasDrawn: false,
          hasPlayed: false,
          saidUno: false,
          mustDrawCards: 0,
          mustSkipTurn: false,
          chosenColor: null,
          lastActivity: new Date()
        }
      });
      
      console.log(`GameState criado/atualizado:`, gameState);

      return {
        message: `Player ${playerName} joined game successfully`,
        gameId: gameId,
        playerName: playerName,
        userId: userId
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`Failed to join game: ${errorMessage}`);
    }
  }

  // ========== MÉTODOS AUXILIARES ==========

  /**
   * Gerar baralho completo de UNO
   */
  private static generateUnoDeck(): Array<{id: string, color: CardColor, value: CardValue}> {
    const deck: Array<{id: string, color: CardColor, value: CardValue}> = [];
    
    // Cartas numéricas (0-9) para cada cor
    const colors: CardColor[] = [CardColor.RED, CardColor.BLUE, CardColor.GREEN, CardColor.YELLOW];
    const numbers: CardValue[] = [
      CardValue.ZERO, CardValue.ONE, CardValue.TWO, CardValue.THREE, CardValue.FOUR,
      CardValue.FIVE, CardValue.SIX, CardValue.SEVEN, CardValue.EIGHT, CardValue.NINE
    ];

    colors.forEach(color => {
      // Uma carta ZERO por cor
      deck.push({ id: `card_${Date.now()}_${Math.random()}`, color, value: CardValue.ZERO });
      
      // Duas cartas de cada número (1-9) por cor
      numbers.slice(1).forEach(value => {
        deck.push({ id: `card_${Date.now()}_${Math.random()}`, color, value });
        deck.push({ id: `card_${Date.now()}_${Math.random()}`, color, value });
      });
      
      // Duas cartas especiais por cor
      deck.push({ id: `card_${Date.now()}_${Math.random()}`, color, value: CardValue.SKIP });
      deck.push({ id: `card_${Date.now()}_${Math.random()}`, color, value: CardValue.SKIP });
      deck.push({ id: `card_${Date.now()}_${Math.random()}`, color, value: CardValue.REVERSE });
      deck.push({ id: `card_${Date.now()}_${Math.random()}`, color, value: CardValue.REVERSE });
      deck.push({ id: `card_${Date.now()}_${Math.random()}`, color, value: CardValue.DRAW_TWO });
      deck.push({ id: `card_${Date.now()}_${Math.random()}`, color, value: CardValue.DRAW_TWO });
    });

    // Cartas coringas
    deck.push({ id: `card_${Date.now()}_${Math.random()}`, color: CardColor.WILD, value: CardValue.WILD });
    deck.push({ id: `card_${Date.now()}_${Math.random()}`, color: CardColor.WILD, value: CardValue.WILD });
    deck.push({ id: `card_${Date.now()}_${Math.random()}`, color: CardColor.WILD, value: CardValue.WILD });
    deck.push({ id: `card_${Date.now()}_${Math.random()}`, color: CardColor.WILD, value: CardValue.WILD });
    deck.push({ id: `card_${Date.now()}_${Math.random()}`, color: CardColor.WILD, value: CardValue.WILD_DRAW_FOUR });
    deck.push({ id: `card_${Date.now()}_${Math.random()}`, color: CardColor.WILD, value: CardValue.WILD_DRAW_FOUR });
    deck.push({ id: `card_${Date.now()}_${Math.random()}`, color: CardColor.WILD, value: CardValue.WILD_DRAW_FOUR });
    deck.push({ id: `card_${Date.now()}_${Math.random()}`, color: CardColor.WILD, value: CardValue.WILD_DRAW_FOUR });

    return this.shuffleDeck(deck);
  }

  /**
   * Embaralhar baralho
   */
  private static shuffleDeck(deck: any[]): any[] {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  /**
   * Distribuir cartas recursivamente
   */
  private static distributeCardsRecursively(
    players: string[], 
    cardsPerPlayer: number, 
    deck: any[]
  ): Record<string, string[]> {
    const playerHands: Record<string, string[]> = {};
    
    // Inicializar mãos vazias
    players.forEach(player => {
      playerHands[player] = [];
    });

    // Função recursiva para distribuir cartas
    const distributeRecursively = (playerIndex: number, cardsRemaining: number): void => {
      if (cardsRemaining === 0) return;
      
      const currentPlayer = players[playerIndex];
      if (!currentPlayer) {
        throw new Error("Invalid player index");
      }
      
      if (deck.length > 0) {
        const card = deck.pop()!;
        if (!playerHands[currentPlayer]) {
          playerHands[currentPlayer] = [];
        }
        playerHands[currentPlayer].push(`${card.color} ${card.value}`);
      }
      
      // Próximo jogador (circular)
      const nextPlayerIndex = (playerIndex + 1) % players.length;
      distributeRecursively(nextPlayerIndex, cardsRemaining - 1);
    };

    distributeRecursively(0, cardsPerPlayer * players.length);
    return playerHands;
  }

  /**
   * Salvar mãos dos jogadores no banco
   */
  private static async savePlayerHands(gameId: string, playerHands: Record<string, string[]>, gameStates: any[]): Promise<void> {
    try {
      // Criar um mapa de nome do jogador para ID
      const playerNameToId = new Map<string, string>();
      gameStates.forEach(gs => {
        playerNameToId.set(gs.player.name, gs.player.id);
      });

      // Primeiro, vamos criar as cartas no banco de dados
      const allCards: Array<{color: CardColor, value: CardValue, gameId: string, playerId: string, position: CardPosition}> = [];
      
      // Adicionar cartas para cada jogador
      Object.entries(playerHands).forEach(([playerName, cards]) => {
        const playerId = playerNameToId.get(playerName);
        if (playerId && cards) {
          cards.forEach(cardStr => {
            const [color, value] = cardStr.split(' ');
            if (color && value) {
              allCards.push({
                color: color as CardColor,
                value: value as CardValue,
                gameId,
                playerId: playerId,
                position: CardPosition.HAND
              });
            }
          });
        }
      });
      
      // Criar todas as cartas no banco usando transação
      const createdCards = await prisma.$transaction(async (tx) => {
        const cards = [];
        for (const cardData of allCards) {
          const card = await tx.card.create({ data: cardData });
          cards.push(card);
        }
        return cards;
      });
      
      logInfo(`Created ${createdCards.length} cards for game ${gameId}`, { gameId, cardCount: createdCards.length });
      
      // Atualizar GameStates existentes com o tamanho da mão
      for (const [playerName, cards] of Object.entries(playerHands)) {
        const playerId = playerNameToId.get(playerName);
        if (playerId) {
          await prisma.gameState.updateMany({
            where: {
              gameId: gameId,
              playerId: playerId
            },
            data: {
              handSize: cards?.length || 0,
              hasDrawn: false,
              hasPlayed: false,
              saidUno: false,
              mustDrawCards: 0,
              mustSkipTurn: false,
              chosenColor: null,
              lastActivity: new Date()
            }
          });
        }
      }
      
      logInfo(`Saving hands for game ${gameId}`, { gameId, playerHands });
    } catch (error) {
      logError('Error saving player hands', error, { gameId });
      throw error;
    }
  }

  /**
   * Verificar se carta pode ser jogada
   */
  private static isValidCardPlay(cardPlayed: string, topCard: any): boolean {
    if (!topCard) return true;
    
    const [playedColor, playedValue] = cardPlayed.split(' ');
    const [topColor, topValue] = [topCard.color, topCard.value];
    
    // Cartas coringas sempre podem ser jogadas
    if (playedColor === 'WILD') return true;
    
    // Mesma cor ou mesmo valor
    return playedColor === topColor || playedValue === topValue;
  }

  /**
   * Mover carta para pilha de descarte
   */
  private static async moveCardToDiscard(gameId: string, player: string, cardId: string): Promise<void> {
    // Implementar lógica para mover carta
    logInfo(`Moving card ${cardId} to discard pile for player ${player}`, { gameId, player, cardId });
  }

  /**
   * Obter próximo jogador
   */
  private static async getNextPlayer(gameId: string, currentPlayer: string): Promise<string> {
    // Implementar lógica para determinar próximo jogador
    // Por simplicidade, retornar um jogador aleatório
    const players = ['Player1', 'Player2', 'Player3'];
    if (players.length === 0) {
      throw new Error("No players available");
    }
    const randomIndex = Math.floor(Math.random() * players.length);
    const randomPlayer = players[randomIndex];
    if (!randomPlayer) {
      throw new Error("Failed to select random player");
    }
    return randomPlayer;
  }

  /**
   * Comprar carta do baralho
   */
  private static async drawCardFromDeck(gameId: string, player: string): Promise<string> {
    // Implementar lógica para comprar carta
    const colors = ['Red', 'Blue', 'Green', 'Yellow'];
    const values = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const randomValue = values[Math.floor(Math.random() * values.length)];
    return `${randomColor} ${randomValue}`;
  }

  /**
   * Comprar múltiplas cartas
   */
  private static async drawMultipleCards(gameId: string, player: string, count: number): Promise<void> {
    // Implementar lógica para comprar múltiplas cartas
    logInfo(`Player ${player} draws ${count} cards`, { gameId, player, count });
  }

  /**
   * Calcular pontuações finais
   */
  private static async calculateFinalScores(gameId: string): Promise<Record<string, number>> {
    // Implementar lógica para calcular pontuações
    return {
      'Player1': 15,
      'Player2': 0,
      'Player3': 10
    };
  }

  /**
   * Registrar movimento do jogo
   */
  private static async recordGameMove(
    gameId: string, 
    playerId: string, 
    moveType: MoveType, 
    description: string
  ): Promise<void> {
    try {
      await prisma.gameMove.create({
        data: {
          gameId,
          playerId,
          moveType,
          description,
          turnNumber: 1 // Implementar lógica para número do turno
        }
      });
    } catch (error) {
      logError('Failed to record game move', error, { gameId, playerId, moveType, description });
    }
  }
}
