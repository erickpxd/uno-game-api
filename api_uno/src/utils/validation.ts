import { ValidationResult } from "../types";

export const validatePlayer = (data: any): ValidationResult => {
  const errors: string[] = [];

  if (!data.name || typeof data.name !== "string" || data.name.length === 0) {
    errors.push("Nome é obrigatório e deve ser uma string não vazia");
  }

  if (!data.age || typeof data.age !== "number" || data.age < 13) {
    errors.push("Idade deve ser pelo menos 13 anos");
  }

  if (
    !data.email ||
    typeof data.email !== "string" ||
    !data.email.includes("@")
  ) {
    errors.push("Email é obrigatório e deve ter um formato válido");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateGame = (data: any): ValidationResult => {
  const errors: string[] = [];

  // Accept either title or name field
  const nameField = data.title || data.name;
  if (!nameField || typeof nameField !== "string" || nameField.length === 0) {
    errors.push("Nome/título é obrigatório e deve ser uma string não vazia");
  }

  // Validar status se fornecido - não obrigatório
  if (data.status) {
    const validStatuses = [
      "WAITING",
      "ACTIVE",
      "PAUSED",
      "FINISHED",
      "CANCELLED",
    ];
    if (
      typeof data.status !== "string" ||
      !validStatuses.includes(data.status.toUpperCase())
    ) {
      errors.push(
        "Status deve ser um dos valores: WAITING, ACTIVE, PAUSED, FINISHED, CANCELLED"
      );
    }
  }

  // Validar maxPlayers se fornecido - permite valores padrão, mas valida se especificado
  if (data.maxPlayers !== undefined && data.maxPlayers !== null) {
    if (
      typeof data.maxPlayers !== "number" ||
      data.maxPlayers < 2 ||
      data.maxPlayers > 10
    ) {
      errors.push("Número máximo de jogadores deve ser entre 2 e 10");
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateCard = (data: any): ValidationResult => {
  const errors: string[] = [];

  // Validar cor com valores permitidos do enum CardColor
  const validColors = ["RED", "BLUE", "GREEN", "YELLOW", "WILD"];
  if (
    !data.color ||
    typeof data.color !== "string" ||
    !validColors.includes(data.color.toUpperCase())
  ) {
    errors.push(
      "Cor é obrigatória e deve ser um dos valores: RED, BLUE, GREEN, YELLOW, WILD"
    );
  }

  // Validar valor com valores permitidos do enum CardValue
  const validValues = [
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
    "SKIP",
    "REVERSE",
    "DRAW_TWO",
    "WILD",
    "WILD_DRAW_FOUR",
  ];
  if (
    !data.value ||
    typeof data.value !== "string" ||
    !validValues.includes(data.value.toUpperCase())
  ) {
    errors.push(
      "Valor é obrigatório e deve ser um dos valores válidos: ZERO, ONE, TWO, THREE, FOUR, FIVE, SIX, SEVEN, EIGHT, NINE, SKIP, REVERSE, DRAW_TWO, WILD, WILD_DRAW_FOUR"
    );
  }

  if (!data.gameId || typeof data.gameId !== "string") {
    errors.push("ID do jogo é obrigatório e deve ser uma string");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateScore = (data: any): ValidationResult => {
  const errors: string[] = [];

  if (!data.playerId || typeof data.playerId !== "string") {
    errors.push("ID do jogador é obrigatório e deve ser uma string");
  }

  if (!data.gameId || typeof data.gameId !== "string") {
    errors.push("ID do jogo é obrigatório e deve ser uma string");
  }

  if (data.score === undefined || typeof data.score !== "number") {
    errors.push("Pontuação é obrigatória e deve ser um número");
  }

  if (data.position === undefined || typeof data.position !== "number") {
    errors.push("Posição é obrigatória e deve ser um número");
  }

  if (typeof data.score === "number" && data.score < 0) {
    errors.push("Pontuação deve ser um número não negativo");
  }

  if (typeof data.position === "number" && data.position < 0) {
    errors.push("Posição deve ser um número não negativo");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
