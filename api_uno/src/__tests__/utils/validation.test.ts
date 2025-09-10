import { validatePlayer, validateGame } from "../../utils/validation";

describe("Validation Tests", () => {
  describe("validatePlayer", () => {
    it("deve validar jogador com dados corretos", () => {
      const validPlayer = {
        name: "João Silva",
        age: 25,
        email: "joao@email.com",
      };

      const result = validatePlayer(validPlayer);

      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it("deve rejeitar nome vazio", () => {
      const invalidPlayer = {
        name: "",
        age: 25,
        email: "joao@email.com",
      };

      const result = validatePlayer(invalidPlayer);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Nome é obrigatório e deve ser uma string não vazia"
      );
    });

    it("deve rejeitar nome não string", () => {
      const invalidPlayer = {
        name: 123,
        age: 25,
        email: "joao@email.com",
      };

      const result = validatePlayer(invalidPlayer);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Nome é obrigatório e deve ser uma string não vazia"
      );
    });

    it("deve rejeitar idade inválida", () => {
      const invalidPlayer = {
        name: "João",
        age: -5,
        email: "joao@email.com",
      };

      const result = validatePlayer(invalidPlayer);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("Idade deve ser pelo menos 13 anos");
    });

    it("deve rejeitar idade não numérica", () => {
      const invalidPlayer = {
        name: "João",
        age: "vinte e cinco",
        email: "joao@email.com",
      };

      const result = validatePlayer(invalidPlayer);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain("Idade deve ser pelo menos 13 anos");
    });

    it("deve rejeitar email inválido", () => {
      const invalidPlayer = {
        name: "João",
        age: 25,
        email: "email-sem-arroba",
      };

      const result = validatePlayer(invalidPlayer);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Email é obrigatório e deve ter um formato válido"
      );
    });

    it("deve rejeitar email vazio", () => {
      const invalidPlayer = {
        name: "João",
        age: 25,
        email: "",
      };

      const result = validatePlayer(invalidPlayer);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Email é obrigatório e deve ter um formato válido"
      );
    });

    it("deve rejeitar múltiplos campos inválidos", () => {
      const invalidPlayer = {
        name: "",
        age: -1,
        email: "invalido",
      };

      const result = validatePlayer(invalidPlayer);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBe(3);
      expect(result.errors).toContain(
        "Nome é obrigatório e deve ser uma string não vazia"
      );
      expect(result.errors).toContain("Idade deve ser pelo menos 13 anos");
      expect(result.errors).toContain(
        "Email é obrigatório e deve ter um formato válido"
      );
    });
  });

  describe("validateGame", () => {
    it("deve validar jogo com dados corretos", () => {
      const validGame = {
        title: "Jogo UNO",
        status: "WAITING",
        maxPlayers: 4,
      };

      const result = validateGame(validGame);

      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it("deve rejeitar título vazio", () => {
      const invalidGame = {
        title: "",
        status: "WAITING",
        maxPlayers: 4,
      };

      const result = validateGame(invalidGame);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Nome/título é obrigatório e deve ser uma string não vazia"
      );
    });

    it("deve aceitar jogo sem status (campo opcional)", () => {
      const validGame = {
        title: "UNO",
        maxPlayers: 4,
      };

      const result = validateGame(validGame);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("deve rejeitar maxPlayers menor que 2", () => {
      const invalidGame = {
        title: "UNO",
        status: "WAITING",
        maxPlayers: 1,
      };

      const result = validateGame(invalidGame);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Número máximo de jogadores deve ser entre 2 e 10"
      );
    });

    it("deve rejeitar maxPlayers não numérico", () => {
      const invalidGame = {
        title: "UNO",
        status: "WAITING",
        maxPlayers: "quatro",
      };

      const result = validateGame(invalidGame);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        "Número máximo de jogadores deve ser entre 2 e 10"
      );
    });

    it("deve rejeitar múltiplos campos inválidos", () => {
      const invalidGame = {
        title: "",
        status: "INVALID",
        maxPlayers: 1,
      };

      const result = validateGame(invalidGame);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBe(3);
      expect(result.errors).toContain(
        "Nome/título é obrigatório e deve ser uma string não vazia"
      );
      expect(result.errors).toContain(
        "Status deve ser um dos valores: WAITING, ACTIVE, PAUSED, FINISHED, CANCELLED"
      );
      expect(result.errors).toContain(
        "Número máximo de jogadores deve ser entre 2 e 10"
      );
    });
  });
});
