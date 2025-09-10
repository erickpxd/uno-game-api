# WebSocket Testing Guide

## Overview

This guide explains how to test the WebSocket functionality that has been implemented in the UNO Game API.

## WebSocket Endpoints

### Connection Information

- **Endpoint**: `ws://localhost:3000`
- **Authentication**: JWT Bearer Token required
- **Protocols**: WebSocket, Polling (Socket.IO)

### API Information Endpoints

- `GET /api/websocket/info` - Get connection information
- `GET /api/websocket/examples` - Get usage examples
- `GET /api/websocket/stats` - Get room statistics

## Testing with Browser Developer Tools

### 1. Connect to WebSocket

```javascript
// In browser console
const socket = io("ws://localhost:3000", {
  auth: {
    token: "your-jwt-token-here",
  },
});

socket.on("connect", () => {
  console.log("Connected to server");
});

socket.on("game_event", (event) => {
  console.log("Game event received:", event);
});
```

### 2. Join a Game Room

```javascript
socket.emit("join_game", {
  gameId: "your-game-id",
  playerId: "your-player-id",
});

socket.on("game_joined", (data) => {
  console.log("Successfully joined game:", data);
});
```

### 3. Send Player Actions

```javascript
// Play a card
socket.emit("player_action", {
  gameId: "your-game-id",
  action: "play_card",
  cardId: "card-id",
  chosenColor: "BLUE",
});

// Draw a card
socket.emit("player_action", {
  gameId: "your-game-id",
  action: "draw_card",
});
```

### 4. Call UNO

```javascript
socket.emit("call_uno", {
  gameId: "your-game-id",
  playerId: "your-player-id",
});
```

### 5. Send Chat Message

```javascript
socket.emit("chat_message", {
  gameId: "your-game-id",
  message: "Hello everyone!",
});
```

## Testing with wscat (Command Line)

### Install wscat

```bash
npm install -g wscat
```

### Connect

```bash
wscat -c ws://localhost:3000 -H "Authorization: Bearer your-jwt-token"
```

## Testing with Postman

1. Create a new WebSocket request
2. Set URL to `ws://localhost:3000`
3. Add Authorization header: `Bearer your-jwt-token`
4. Connect and send messages

## Event Types

### Client to Server Events

- `join_game` - Join a game room
- `leave_game` - Leave a game room
- `spectate_game` - Spectate a game
- `player_action` - Perform game actions
- `call_uno` - Call UNO
- `challenge_player` - Challenge another player
- `chat_message` - Send chat message
- `reconnect_game` - Reconnect to a game

### Server to Client Events

- `game_event` - General game events
- `game_joined` - Successfully joined game
- `game_reconnected` - Successfully reconnected
- `spectate_joined` - Successfully joined as spectator
- `error` - Error messages

### Game Event Types

- `PLAYER_JOINED` - Player joined the game
- `PLAYER_LEFT` - Player left the game
- `CARD_PLAYED` - Card was played
- `CARD_DRAWN` - Card was drawn
- `GAME_STARTED` - Game started
- `GAME_ENDED` - Game ended
- `TURN_CHANGED` - Turn changed to next player
- `UNO_CALLED` - Player called UNO
- `CHALLENGE_MADE` - Player challenged another
- `GAME_STATE_UPDATE` - Game state updated
- `CHAT_MESSAGE` - Chat message received

## Example Test Flow

1. **Setup**: Start the API server
2. **Authenticate**: Get JWT token via `/api/auth/login`
3. **Create Game**: Create a new game via `/api/games`
4. **Connect WebSocket**: Connect with JWT token
5. **Join Game**: Join the created game room
6. **Test Actions**: Send various game actions
7. **Verify Events**: Confirm events are received correctly

## Error Handling

Common errors and solutions:

- **Authentication Error**: Ensure JWT token is valid and included
- **Connection Failed**: Check if server is running on port 3000
- **Room Not Found**: Verify game ID exists
- **Permission Denied**: Ensure user has access to the game

## Performance Testing

The WebSocket service includes:

- Automatic cleanup of inactive connections (every 5 minutes)
- Connection heartbeat monitoring
- Reconnection support
- Room-based message broadcasting

## Integration with Game Logic

The WebSocket service integrates with:

- Game state updates
- Turn management
- Card playing actions
- UNO rule enforcement
- Player challenges

## Next Steps

1. Test basic connection and authentication
2. Test joining/leaving game rooms
3. Test game actions and events
4. Test error scenarios
5. Test reconnection functionality
6. Performance test with multiple clients

For more detailed API documentation, visit `/api-docs` when the server is running.
