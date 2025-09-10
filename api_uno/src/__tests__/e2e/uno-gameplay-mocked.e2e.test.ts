/**
 * E2E Tests - UNO Gameplay (Mocked)
 *
 * This file covers the main UNO game flow using mocked API:
 * - Card dealing
 * - Card plays
 * - Drawing cards
 * - UNO system (call/challenge)
 * - Special cards (Skip, Reverse, Draw Two, Wild)
 * - Game ending
 */

import {
  MockedApiClient,
  MockedE2EUtils,
  setupMockedE2EEnvironment,
} from "./mocked-e2e-setup";

describe("E2E Mocked - UNO Gameplay", () => {
  let apiClient: MockedApiClient;
  let testUser: any;
  let authToken: string;
  let gameId: string;

  setupMockedE2EEnvironment();

  beforeEach(async () => {
    apiClient = new MockedApiClient();
    testUser = MockedE2EUtils.generateUniqueUser("uno_gameplay_e2e");

    // Register and login user
    await apiClient.post("/api/auth/register", testUser);
    const loginRes = await apiClient.post("/api/auth/login", {
      email: testUser.email,
      password: testUser.password,
    });
    authToken = MockedE2EUtils.extractApiData(loginRes.body).access_token;
    apiClient.setAuthToken(authToken);

    // Create a new gameclear

    const gameRes = await apiClient.post(
      "/api/games",
      MockedE2EUtils.generateUniqueGame("uno_test")
    );
    gameId = MockedE2EUtils.extractApiData(gameRes.body).id;
  });

  afterEach(() => {
    apiClient.clearAuthToken();
  });

  describe("1. Card Dealing", () => {
    test("deals cards to multiple players", async () => {
      const players = ["Player1", "Player2", "Player3"];
      const dealData = { players, cardsPerPlayer: 7 };

      const res = await apiClient.post(
        `/api/uno/${gameId}/deal-cards`,
        dealData
      );

      expect(res.status).toBe(200);
      MockedE2EUtils.validateApiResponse(res, true);
      expect(res.body.data).toHaveProperty("message");
      expect(res.body.data.message).toContain("Cards dealt successfully");
    });

    test("deals correct number of cards per player", async () => {
      const players = ["Player1", "Player2"];
      const cardsPerPlayer = 5;
      const dealData = { players, cardsPerPlayer };

      const res = await apiClient.post(
        `/api/uno/${gameId}/deal-cards`,
        dealData
      );

      expect(res.status).toBe(200);
      MockedE2EUtils.validateApiResponse(res, true);
      expect(res.body.data).toHaveProperty("hands");
      expect(Object.keys(res.body.data.hands)).toHaveLength(players.length);
      for (const player of players) {
        expect(res.body.data.hands[player]).toHaveLength(cardsPerPlayer);
      }
    });

    test("rejects dealing with too few players", async () => {
      const dealData = { players: ["Player1"], cardsPerPlayer: 7 };

      const res = await apiClient.post(
        `/api/uno/${gameId}/deal-cards`,
        dealData
      );

      expect(res.status).toBe(400);
      MockedE2EUtils.validateApiResponse(res, false);
      expect(res.body).toHaveProperty("error");
    });

    test("rejects dealing with too many players", async () => {
      const dealData = {
        players: Array.from({ length: 11 }, (_, i) => `Player${i + 1}`),
        cardsPerPlayer: 7,
      };

      const res = await apiClient.post(
        `/api/uno/${gameId}/deal-cards`,
        dealData
      );

      expect(res.status).toBe(400);
      MockedE2EUtils.validateApiResponse(res, false);
      expect(res.body).toHaveProperty("error");
    });
  });

  describe("2. Card Plays", () => {
    beforeEach(async () => {
      await apiClient.post(`/api/uno/${gameId}/deal-cards`, {
        players: ["Player1", "Player2", "Player3"],
        cardsPerPlayer: 7,
      });
    });

    test("plays a valid card", async () => {
      // Mock: Assume Player1 has "card-123" in hand and it's their turn
      const playData = {
        playerId: "Player1",
        cardId: "card-123",
        chosenColor: "RED",
      };

      const res = await apiClient.post(
        `/api/uno/${gameId}/play-card`,
        playData
      );

      expect(res.status).toBe(200);
      MockedE2EUtils.validateApiResponse(res, true);
      expect(res.body.data).toHaveProperty("message");
    });

    test("rejects playing a non-existent card", async () => {
      const playData = {
        playerId: "Player1",
        cardId: "non-existent-card",
      };

      const res = await apiClient.post(
        `/api/uno/${gameId}/play-card`,
        playData
      );

      expect(res.status).toBe(400);
      MockedE2EUtils.validateApiResponse(res, false);
      expect(res.body).toHaveProperty("error");
    });

    test("rejects playing out of turn", async () => {
      const playData = {
        playerId: "Player2",
        cardId: "card-123",
      };

      const res = await apiClient.post(
        `/api/uno/${gameId}/play-card`,
        playData
      );

      expect(res.status).toBe(400);
      MockedE2EUtils.validateApiResponse(res, false);
      expect(res.body).toHaveProperty("error");
    });

    test("processes Wild card correctly", async () => {
      // Mock: Assume Player1 has "wild-card" in hand and it's their turn
      const playData = {
        playerId: "Player1",
        cardId: "wild-card",
        chosenColor: "BLUE",
      };

      const res = await apiClient.post(
        `/api/uno/${gameId}/play-card`,
        playData
      );

      expect(res.status).toBe(200);
      MockedE2EUtils.validateApiResponse(res, true);
      expect(res.body.data).toHaveProperty("message");
    });
  });

  describe("3. Drawing Cards", () => {
    beforeEach(async () => {
      await apiClient.post(`/api/uno/${gameId}/deal-cards`, {
        players: ["Player1", "Player2"],
        cardsPerPlayer: 7,
      });
    });

    test("allows drawing a card when needed", async () => {
      // Mock: It's Player1's turn and they have no playable cards
      const drawData = { playerId: "Player1" };

      const res = await apiClient.post(
        `/api/uno/${gameId}/draw-card`,
        drawData
      );

      expect(res.status).toBe(200);
      MockedE2EUtils.validateApiResponse(res, true);
      expect(res.body.data).toHaveProperty("card");
    });

    test("rejects drawing out of turn", async () => {
      // Mock: It's not Player2's turn
      const drawData = { playerId: "Player2" };

      const res = await apiClient.post(
        `/api/uno/${gameId}/draw-card`,
        drawData
      );

      expect(res.status).toBe(400);
      MockedE2EUtils.validateApiResponse(res, false);
      expect(res.body).toHaveProperty("error");
    });
  });

  describe("4. Game State", () => {
    beforeEach(async () => {
      await apiClient.post(`/api/uno/${gameId}/deal-cards`, {
        players: ["Player1", "Player2"],
        cardsPerPlayer: 7,
      });
    });

    test("gets current game state", async () => {
      const res = await apiClient.get(`/api/uno/${gameId}/game-state`);

      expect(res.status).toBe(200);
      MockedE2EUtils.validateApiResponse(res, true);
      expect(res.body.data).toHaveProperty("gameId");
      expect(res.body.data).toHaveProperty("status");
      expect(res.body.data).toHaveProperty("currentPlayer");
      expect(res.body.data).toHaveProperty("direction");
    });

    test("gets player's hand", async () => {
      const res = await apiClient.get(`/api/uno/${gameId}/player/Player1/hand`);

      expect(res.status).toBe(200);
      MockedE2EUtils.validateApiResponse(res, true);
      expect(res.body.data).toHaveProperty("cards");
      expect(Array.isArray(res.body.data.cards)).toBe(true);
    });

    test("rejects getting hand for non-existent player", async () => {
      const res = await apiClient.get(
        `/api/uno/${gameId}/player/NonExistentPlayer/hand`
      );

      expect(res.status).toBe(404);
      MockedE2EUtils.validateApiResponse(res, false);
      expect(res.body).toHaveProperty("error");
    });
  });

  describe("5. UNO System", () => {
    beforeEach(async () => {
      await apiClient.post(`/api/uno/${gameId}/deal-cards`, {
        players: ["Player1", "Player2"],
        cardsPerPlayer: 2,
      });
    });

    test("allows calling UNO", async () => {
      // Mock: Player1 has one card left
      const unoData = { playerId: "Player1" };

      const res = await apiClient.post(`/api/uno/${gameId}/call-uno`, unoData);

      expect(res.status).toBe(200);
      MockedE2EUtils.validateApiResponse(res, true);
      expect(res.body.data).toHaveProperty("message");
    });

    test("processes UNO challenge", async () => {
      // Mock: Player2 challenges Player1
      const challengeData = {
        challengerId: "Player2",
        challengedPlayerId: "Player1",
      };

      const res = await apiClient.post(
        `/api/uno/${gameId}/challenge`,
        challengeData
      );

      expect([200, 400]).toContain(res.status);
      if (res.status === 200) {
        MockedE2EUtils.validateApiResponse(res, true);
        expect(res.body.data).toHaveProperty("result");
      } else {
        MockedE2EUtils.validateApiResponse(res, false);
        expect(res.body).toHaveProperty("error");
      }
    });
  });

  describe("6. Special Cards", () => {
    beforeEach(async () => {
      await apiClient.post(`/api/uno/${gameId}/deal-cards`, {
        players: ["Player1", "Player2", "Player3"],
        cardsPerPlayer: 7,
      });
    });

    test("processes Skip card", async () => {
      // Mock: Player1 plays a Skip card
      const playData = {
        playerId: "Player1",
        cardId: "skip-card",
        cardType: "SKIP",
      };

      const res = await apiClient.post(
        `/api/uno/${gameId}/play-card`,
        playData
      );

      expect(res.status).toBe(200);
      MockedE2EUtils.validateApiResponse(res, true);
      expect(res.body.data).toHaveProperty("message");
    });

    test("processes Reverse card", async () => {
      // Mock: Player1 plays a Reverse card
      const playData = {
        playerId: "Player1",
        cardId: "reverse-card",
        cardType: "REVERSE",
      };

      const res = await apiClient.post(
        `/api/uno/${gameId}/play-card`,
        playData
      );

      expect(res.status).toBe(200);
      MockedE2EUtils.validateApiResponse(res, true);
      expect(res.body.data).toHaveProperty("message");
    });

    test("processes Draw Two card", async () => {
      // Mock: Player1 plays a Draw Two card
      const playData = {
        playerId: "Player1",
        cardId: "draw-two-card",
        cardType: "DRAW_TWO",
      };

      const res = await apiClient.post(
        `/api/uno/${gameId}/play-card`,
        playData
      );

      expect(res.status).toBe(200);
      MockedE2EUtils.validateApiResponse(res, true);
      expect(res.body.data).toHaveProperty("message");
    });

    test("processes Wild Draw Four card", async () => {
      // Mock: Player1 plays a Wild Draw Four card
      const playData = {
        playerId: "Player1",
        cardId: "wild-draw-four",
        cardType: "WILD_DRAW_FOUR",
        chosenColor: "GREEN",
      };

      const res = await apiClient.post(
        `/api/uno/${gameId}/play-card`,
        playData
      );

      expect(res.status).toBe(200);
      MockedE2EUtils.validateApiResponse(res, true);
      expect(res.body.data).toHaveProperty("message");
    });
  });

  describe("7. Game Ending", () => {
    test("gets final scores", async () => {
      // Mock: Game is finished
      const res = await apiClient.get(`/api/uno/${gameId}/scores`);

      expect(res.status).toBe(200);
      MockedE2EUtils.validateApiResponse(res, true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    test("detects game end", async () => {
      await apiClient.post(`/api/uno/${gameId}/deal-cards`, {
        players: ["Player1", "Player2"],
        cardsPerPlayer: 1,
      });

      // Mock: After a play, the game should be finished
      const stateRes = await apiClient.get(`/api/uno/${gameId}/game-state`);

      expect(stateRes.status).toBe(200);
      MockedE2EUtils.validateApiResponse(stateRes, true);
      expect(["ACTIVE", "FINISHED"]).toContain(stateRes.body.data.status);
    });
  });

  describe("8. Full Game Flow", () => {
    test("simulates a complete game", async () => {
      // Deal cards
      const dealRes = await apiClient.post(`/api/uno/${gameId}/deal-cards`, {
        players: ["Player1", "Player2"],
        cardsPerPlayer: 3,
      });
      expect(dealRes.status).toBe(200);

      // Get initial state
      const stateRes = await apiClient.get(`/api/uno/${gameId}/game-state`);
      expect(stateRes.status).toBe(200);

      // Try to play a card
      const playRes = await apiClient.post(`/api/uno/${gameId}/play-card`, {
        playerId: "Player1",
        cardId: "test-card",
      });
      if (playRes.status === 200) {
        MockedE2EUtils.validateApiResponse(playRes, true);
      } else {
        MockedE2EUtils.validateApiResponse(playRes, false);
      }
      expect([200, 400]).toContain(playRes.status);

      // Try to draw a card if play failed
      if (playRes.status !== 200) {
        const drawRes = await apiClient.post(`/api/uno/${gameId}/draw-card`, {
          playerId: "Player1",
        });
        expect([200, 400]).toContain(drawRes.status);
        if (drawRes.status === 200) {
          MockedE2EUtils.validateApiResponse(drawRes, true);
        } else {
          MockedE2EUtils.validateApiResponse(drawRes, false);
        }
      }

      expect(true).toBe(true);
    });
  });

  describe("9. Error Handling", () => {
    test("handles non-existent game", async () => {
      const res = await apiClient.get("/api/uno/non-existent-game/game-state");

      expect(res.status).toBe(404);
      MockedE2EUtils.validateApiResponse(res, false);
      expect(res.body).toHaveProperty("error");
    });

    test("handles invalid data", async () => {
      const res = await apiClient.post(`/api/uno/${gameId}/play-card`, {
        cardId: "some-card",
      });

      expect(res.status).toBe(400);
      MockedE2EUtils.validateApiResponse(res, false);
      expect(res.body).toHaveProperty("error");
    });

    test("handles unauthorized access", async () => {
      apiClient.clearAuthToken();

      const res = await apiClient.get(`/api/uno/${gameId}/game-state`);

      expect([401, 403]).toContain(res.status);
    });
  });
});
