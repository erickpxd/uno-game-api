import { Server as HTTPServer } from "http";
import { Server as SocketIOServer, Socket } from "socket.io";
import { logInfo, logError } from "../utils/logger";
import jwt from "jsonwebtoken";
import { config } from "../config";

export interface GameRoom {
  gameId: string;
  players: Map<string, PlayerSocket>;
  spectators: Set<string>;
  isActive: boolean;
}

export interface PlayerSocket {
  socketId: string;
  playerId: string;
  username: string;
  isConnected: boolean;
  lastActivity: Date;
}

export interface GameEvent {
  type:
    | "PLAYER_JOINED"
    | "PLAYER_LEFT"
    | "CARD_PLAYED"
    | "CARD_DRAWN"
    | "GAME_STARTED"
    | "GAME_ENDED"
    | "TURN_CHANGED"
    | "UNO_CALLED"
    | "CHALLENGE_MADE"
    | "ERROR"
    | "GAME_STATE_UPDATE"
    | "CHAT_MESSAGE";
  gameId: string;
  playerId?: string;
  data?: any;
  timestamp: Date;
}

class WebSocketService {
  private io: SocketIOServer;
  private gameRooms: Map<string, GameRoom> = new Map();
  private playerSockets: Map<string, string> = new Map(); // playerId -> socketId mapping

  constructor(server: HTTPServer) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: "*", // Configure this properly for production
        methods: ["GET", "POST"],
        credentials: true,
      },
      transports: ["websocket", "polling"],
    });

    this.setupMiddleware();
    this.setupEventHandlers();
    logInfo("WebSocket service initialized");
  }

  private setupMiddleware(): void {
    // Authentication middleware for WebSocket connections
    this.io.use((socket, next) => {
      const token =
        socket.handshake.auth.token ||
        socket.handshake.headers.authorization?.replace("Bearer ", "");

      if (!token) {
        return next(new Error("Authentication token required"));
      }

      try {
        const decoded = jwt.verify(token, config.jwtSecret) as any;
        socket.data.userId = decoded.id;
        socket.data.username = decoded.username;
        next();
      } catch (error) {
        next(new Error("Invalid authentication token"));
      }
    });
  }

  private setupEventHandlers(): void {
    this.io.on("connection", (socket: Socket) => {
      logInfo(`Client connected: ${socket.id} (User: ${socket.data.username})`);

      // Handle joining a game room
      socket.on("join_game", (data: { gameId: string; playerId: string }) => {
        this.handleJoinGame(socket, data);
      });

      // Handle leaving a game room
      socket.on("leave_game", (data: { gameId: string; playerId: string }) => {
        this.handleLeaveGame(socket, data);
      });

      // Handle spectating a game
      socket.on("spectate_game", (data: { gameId: string }) => {
        this.handleSpectateGame(socket, data);
      });

      // Handle player actions
      socket.on("player_action", (data: any) => {
        this.handlePlayerAction(socket, data);
      });

      // Handle UNO call
      socket.on("call_uno", (data: { gameId: string; playerId: string }) => {
        this.handleUnoCall(socket, data);
      });

      // Handle challenge
      socket.on(
        "challenge_player",
        (data: {
          gameId: string;
          challengerId: string;
          challengedPlayerId: string;
        }) => {
          this.handleChallenge(socket, data);
        }
      );

      // Handle chat messages
      socket.on("chat_message", (data: { gameId: string; message: string }) => {
        this.handleChatMessage(socket, data);
      });

      // Handle disconnection
      socket.on("disconnect", () => {
        this.handleDisconnect(socket);
      });

      // Handle reconnection
      socket.on(
        "reconnect_game",
        (data: { gameId: string; playerId: string }) => {
          this.handleReconnectGame(socket, data);
        }
      );
    });
  }

  private handleJoinGame(
    socket: Socket,
    data: { gameId: string; playerId: string }
  ): void {
    try {
      const { gameId, playerId } = data;

      if (!this.gameRooms.has(gameId)) {
        this.gameRooms.set(gameId, {
          gameId,
          players: new Map(),
          spectators: new Set(),
          isActive: false,
        });
      }

      const room = this.gameRooms.get(gameId)!;
      const playerSocket: PlayerSocket = {
        socketId: socket.id,
        playerId,
        username: socket.data.username,
        isConnected: true,
        lastActivity: new Date(),
      };

      room.players.set(playerId, playerSocket);
      this.playerSockets.set(playerId, socket.id);

      socket.join(gameId);

      const event: GameEvent = {
        type: "PLAYER_JOINED",
        gameId,
        playerId,
        data: {
          username: socket.data.username,
          playersCount: room.players.size,
        },
        timestamp: new Date(),
      };

      this.broadcastToRoom(gameId, event);
      logInfo(`Player ${playerId} joined game ${gameId}`);

      // Send current game state to the newly joined player
      socket.emit("game_joined", {
        success: true,
        gameId,
        playerId,
        playersInRoom: Array.from(room.players.values()).map((p) => ({
          playerId: p.playerId,
          username: p.username,
          isConnected: p.isConnected,
        })),
      });
    } catch (error) {
      logError("Error handling join game:", error);
      socket.emit("error", { message: "Failed to join game" });
    }
  }

  private handleLeaveGame(
    socket: Socket,
    data: { gameId: string; playerId: string }
  ): void {
    try {
      const { gameId, playerId } = data;
      const room = this.gameRooms.get(gameId);

      if (room && room.players.has(playerId)) {
        room.players.delete(playerId);
        this.playerSockets.delete(playerId);
        socket.leave(gameId);

        const event: GameEvent = {
          type: "PLAYER_LEFT",
          gameId,
          playerId,
          data: {
            username: socket.data.username,
            playersCount: room.players.size,
          },
          timestamp: new Date(),
        };

        this.broadcastToRoom(gameId, event);

        // Clean up empty rooms
        if (room.players.size === 0 && room.spectators.size === 0) {
          this.gameRooms.delete(gameId);
        }

        logInfo(`Player ${playerId} left game ${gameId}`);
      }
    } catch (error) {
      logError("Error handling leave game:", error);
    }
  }

  private handleSpectateGame(socket: Socket, data: { gameId: string }): void {
    try {
      const { gameId } = data;

      if (!this.gameRooms.has(gameId)) {
        socket.emit("error", { message: "Game not found" });
        return;
      }

      const room = this.gameRooms.get(gameId)!;
      room.spectators.add(socket.id);
      socket.join(gameId);

      socket.emit("spectate_joined", {
        success: true,
        gameId,
        playersCount: room.players.size,
        spectatorsCount: room.spectators.size,
      });

      logInfo(`Spectator ${socket.id} joined game ${gameId}`);
    } catch (error) {
      logError("Error handling spectate game:", error);
      socket.emit("error", { message: "Failed to join as spectator" });
    }
  }

  private handlePlayerAction(socket: Socket, data: any): void {
    try {
      const { gameId, action, ...actionData } = data;

      const event: GameEvent = {
        type: "CARD_PLAYED",
        gameId,
        playerId: socket.data.userId,
        data: {
          action,
          ...actionData,
          username: socket.data.username,
        },
        timestamp: new Date(),
      };

      this.broadcastToRoom(gameId, event);
      logInfo(`Player action in game ${gameId}: ${action}`);
    } catch (error) {
      logError("Error handling player action:", error);
      socket.emit("error", { message: "Failed to process player action" });
    }
  }

  private handleUnoCall(
    socket: Socket,
    data: { gameId: string; playerId: string }
  ): void {
    try {
      const { gameId, playerId } = data;

      const event: GameEvent = {
        type: "UNO_CALLED",
        gameId,
        playerId,
        data: {
          username: socket.data.username,
        },
        timestamp: new Date(),
      };

      this.broadcastToRoom(gameId, event);
      logInfo(`UNO called by ${playerId} in game ${gameId}`);
    } catch (error) {
      logError("Error handling UNO call:", error);
      socket.emit("error", { message: "Failed to call UNO" });
    }
  }

  private handleChallenge(
    socket: Socket,
    data: { gameId: string; challengerId: string; challengedPlayerId: string }
  ): void {
    try {
      const { gameId, challengerId, challengedPlayerId } = data;

      const event: GameEvent = {
        type: "CHALLENGE_MADE",
        gameId,
        playerId: challengerId,
        data: {
          challengerId,
          challengedPlayerId,
          challengerUsername: socket.data.username,
        },
        timestamp: new Date(),
      };

      this.broadcastToRoom(gameId, event);
      logInfo(
        `Challenge made by ${challengerId} against ${challengedPlayerId} in game ${gameId}`
      );
    } catch (error) {
      logError("Error handling challenge:", error);
      socket.emit("error", { message: "Failed to make challenge" });
    }
  }

  private handleChatMessage(
    socket: Socket,
    data: { gameId: string; message: string }
  ): void {
    try {
      const { gameId, message } = data;

      const chatEvent: GameEvent = {
        type: "CHAT_MESSAGE",
        gameId,
        playerId: socket.data.userId,
        data: {
          message,
          username: socket.data.username,
          timestamp: new Date(),
        },
        timestamp: new Date(),
      };

      this.broadcastToRoom(gameId, chatEvent);
    } catch (error) {
      logError("Error handling chat message:", error);
    }
  }

  private handleReconnectGame(
    socket: Socket,
    data: { gameId: string; playerId: string }
  ): void {
    try {
      const { gameId, playerId } = data;
      const room = this.gameRooms.get(gameId);

      if (room && room.players.has(playerId)) {
        const playerSocket = room.players.get(playerId)!;
        playerSocket.socketId = socket.id;
        playerSocket.isConnected = true;
        playerSocket.lastActivity = new Date();

        this.playerSockets.set(playerId, socket.id);
        socket.join(gameId);

        socket.emit("game_reconnected", {
          success: true,
          gameId,
          playerId,
        });

        const event: GameEvent = {
          type: "PLAYER_JOINED",
          gameId,
          playerId,
          data: {
            username: socket.data.username,
            reconnected: true,
          },
          timestamp: new Date(),
        };

        this.broadcastToRoom(gameId, event, socket.id);
        logInfo(`Player ${playerId} reconnected to game ${gameId}`);
      }
    } catch (error) {
      logError("Error handling reconnect:", error);
      socket.emit("error", { message: "Failed to reconnect to game" });
    }
  }

  private handleDisconnect(socket: Socket): void {
    try {
      logInfo(
        `Client disconnected: ${socket.id} (User: ${socket.data.username})`
      );

      // Mark player as disconnected but keep them in the room for potential reconnection
      for (const [gameId, room] of this.gameRooms) {
        for (const [playerId, playerSocket] of room.players) {
          if (playerSocket.socketId === socket.id) {
            playerSocket.isConnected = false;
            playerSocket.lastActivity = new Date();

            const event: GameEvent = {
              type: "PLAYER_LEFT",
              gameId,
              playerId,
              data: {
                username: socket.data.username,
                disconnected: true,
                temporary: true,
              },
              timestamp: new Date(),
            };

            this.broadcastToRoom(gameId, event, socket.id);
            break;
          }
        }

        // Remove from spectators
        room.spectators.delete(socket.id);
      }
    } catch (error) {
      logError("Error handling disconnect:", error);
    }
  }

  // Public methods for game controllers to use
  public notifyGameStateUpdate(gameId: string, gameState: any): void {
    const event: GameEvent = {
      type: "GAME_STATE_UPDATE",
      gameId,
      data: gameState,
      timestamp: new Date(),
    };

    this.broadcastToRoom(gameId, event);
  }

  public notifyGameStarted(gameId: string, gameData: any): void {
    const event: GameEvent = {
      type: "GAME_STARTED",
      gameId,
      data: gameData,
      timestamp: new Date(),
    };

    this.broadcastToRoom(gameId, event);
  }

  public notifyGameEnded(gameId: string, gameResult: any): void {
    const event: GameEvent = {
      type: "GAME_ENDED",
      gameId,
      data: gameResult,
      timestamp: new Date(),
    };

    this.broadcastToRoom(gameId, event);
  }

  public notifyTurnChanged(
    gameId: string,
    currentPlayer: string,
    nextPlayer: string
  ): void {
    const event: GameEvent = {
      type: "TURN_CHANGED",
      gameId,
      data: {
        currentPlayer,
        nextPlayer,
      },
      timestamp: new Date(),
    };

    this.broadcastToRoom(gameId, event);
  }

  public notifyError(gameId: string, playerId: string, error: string): void {
    const socketId = this.playerSockets.get(playerId);
    if (socketId) {
      this.io.to(socketId).emit("error", {
        message: error,
        timestamp: new Date(),
      });
    }
  }

  private broadcastToRoom(
    gameId: string,
    event: GameEvent,
    excludeSocketId?: string
  ): void {
    if (excludeSocketId) {
      this.io.to(gameId).except(excludeSocketId).emit("game_event", event);
    } else {
      this.io.to(gameId).emit("game_event", event);
    }
  }

  // Cleanup methods
  public cleanupInactiveConnections(): void {
    const now = new Date();
    const inactivityThreshold = 5 * 60 * 1000; // 5 minutes

    for (const [gameId, room] of this.gameRooms) {
      for (const [playerId, playerSocket] of room.players) {
        if (
          !playerSocket.isConnected &&
          now.getTime() - playerSocket.lastActivity.getTime() >
            inactivityThreshold
        ) {
          room.players.delete(playerId);
          this.playerSockets.delete(playerId);
          logInfo(`Cleaned up inactive player ${playerId} from game ${gameId}`);
        }
      }

      // Clean up empty rooms
      if (room.players.size === 0 && room.spectators.size === 0) {
        this.gameRooms.delete(gameId);
        logInfo(`Cleaned up empty game room ${gameId}`);
      }
    }
  }

  public getGameRoomStats(): any {
    return {
      totalRooms: this.gameRooms.size,
      totalPlayers: Array.from(this.gameRooms.values()).reduce(
        (sum, room) => sum + room.players.size,
        0
      ),
      totalSpectators: Array.from(this.gameRooms.values()).reduce(
        (sum, room) => sum + room.spectators.size,
        0
      ),
      rooms: Array.from(this.gameRooms.entries()).map(([gameId, room]) => ({
        gameId,
        playersCount: room.players.size,
        spectatorsCount: room.spectators.size,
        isActive: room.isActive,
      })),
    };
  }
}

export default WebSocketService;
