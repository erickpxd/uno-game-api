import { Request, Response } from "express";
import { formatResponse } from "../utils/response";
import { logInfo, logError } from "../utils/logger";

class WebSocketController {
  /**
   * Get WebSocket connection information
   */
  public getConnectionInfo = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const connectionInfo = {
        endpoint: `ws://localhost:${process.env.PORT || 3000}`,
        protocols: ["websocket", "polling"],
        authentication: {
          type: "JWT Bearer Token",
          header: "authorization",
          description:
            "Include JWT token in handshake auth or authorization header",
        },
        events: {
          client_to_server: [
            "join_game",
            "leave_game",
            "spectate_game",
            "player_action",
            "call_uno",
            "challenge_player",
            "chat_message",
            "reconnect_game",
          ],
          server_to_client: [
            "game_event",
            "game_joined",
            "game_reconnected",
            "spectate_joined",
            "error",
            "chat_message",
          ],
        },
        gameEvents: [
          "PLAYER_JOINED",
          "PLAYER_LEFT",
          "CARD_PLAYED",
          "CARD_DRAWN",
          "GAME_STARTED",
          "GAME_ENDED",
          "TURN_CHANGED",
          "UNO_CALLED",
          "CHALLENGE_MADE",
          "GAME_STATE_UPDATE",
        ],
      };

      res
        .status(200)
        .json(
          formatResponse(
            true,
            connectionInfo,
            "WebSocket connection info retrieved"
          )
        );
    } catch (error) {
      logError("Error getting WebSocket connection info:", error);
      res
        .status(500)
        .json(
          formatResponse(false, null, "Failed to get WebSocket connection info")
        );
    }
  };

  /**
   * Get WebSocket usage examples
   */
  public getUsageExamples = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const examples = {
        javascript: {
          connection: `
// Using Socket.IO client
import io from 'socket.io-client';

const socket = io('ws://localhost:3000', {
  auth: {
    token: 'your-jwt-token'
  }
});

socket.on('connect', () => {
  console.log('Connected to server');
});

socket.on('game_event', (event) => {
  console.log('Game event:', event);
});
          `,
          joinGame: `
// Join a game room
socket.emit('join_game', {
  gameId: 'game-id-here',
  playerId: 'player-id-here'
});

// Listen for successful join
socket.on('game_joined', (data) => {
  console.log('Successfully joined game:', data);
});
          `,
          playerAction: `
// Play a card
socket.emit('player_action', {
  gameId: 'game-id-here',
  action: 'play_card',
  cardId: 'card-id-here',
  chosenColor: 'BLUE' // for wild cards
});

// Draw a card
socket.emit('player_action', {
  gameId: 'game-id-here',
  action: 'draw_card'
});
          `,
          callUno: `
// Call UNO
socket.emit('call_uno', {
  gameId: 'game-id-here',
  playerId: 'player-id-here'
});
          `,
          challenge: `
// Challenge another player
socket.emit('challenge_player', {
  gameId: 'game-id-here',
  challengerId: 'your-player-id',
  challengedPlayerId: 'target-player-id'
});
          `,
          chat: `
// Send chat message
socket.emit('chat_message', {
  gameId: 'game-id-here',
  message: 'Hello everyone!'
});
          `,
        },
        curl: `
# WebSocket connections cannot be established with curl
# Use a WebSocket client or the JavaScript examples above
# For testing, you can use tools like:
# - wscat: wscat -c ws://localhost:3000 -H "Authorization: Bearer your-jwt-token"
# - Postman WebSocket requests
# - Browser developer tools
        `,
      };

      res
        .status(200)
        .json(
          formatResponse(true, examples, "WebSocket usage examples retrieved")
        );
    } catch (error) {
      logError("Error getting WebSocket usage examples:", error);
      res
        .status(500)
        .json(
          formatResponse(false, null, "Failed to get WebSocket usage examples")
        );
    }
  };

  /**
   * Get WebSocket room statistics (admin only)
   */
  public getRoomStats = async (req: Request, res: Response): Promise<void> => {
    try {
      // This would need to be connected to the actual WebSocket service instance
      // For now, return a placeholder response
      const stats = {
        message: "WebSocket room statistics endpoint",
        note: "This endpoint requires integration with the WebSocket service instance",
        placeholder: {
          totalRooms: 0,
          totalPlayers: 0,
          totalSpectators: 0,
          rooms: [],
        },
      };

      res
        .status(200)
        .json(formatResponse(true, stats, "WebSocket room stats retrieved"));
    } catch (error) {
      logError("Error getting WebSocket room stats:", error);
      res
        .status(500)
        .json(
          formatResponse(false, null, "Failed to get WebSocket room stats")
        );
    }
  };
}

export { WebSocketController };
export default WebSocketController;
