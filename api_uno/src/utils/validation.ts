import { ValidationResult } from "../types";

export const validatePlayer = (data: any): ValidationResult => {
  const errors: string[] = [];

  if (
    !data.name ||
    typeof data.name !== "string" ||
    data.name.trim().length === 0
  ) {
    errors.push("Nome é obrigatório e deve ser uma string não vazia");
  }

  if (!data.age || typeof data.age !== "number" || data.age < 0) {
    errors.push("Idade é obrigatória e deve ser um número positivo");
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

  if (
    !data.title ||
    typeof data.title !== "string" ||
    data.title.trim().length === 0
  ) {
    errors.push("Título é obrigatório e deve ser uma string não vazia");
  }

  if (!data.status || typeof data.status !== "string") {
    errors.push("Status é obrigatório e deve ser uma string");
  }

  if (
    !data.maxPlayers ||
    typeof data.maxPlayers !== "number" ||
    data.maxPlayers < 2
  ) {
    errors.push(
      "Número máximo de jogadores é obrigatório e deve ser no mínimo 2"
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateCard = (data: any): ValidationResult => {
  const errors: string[] = [];

  if (!data.color || typeof data.color !== "string") {
    errors.push("Cor é obrigatória e deve ser uma string");
  }

  if (!data.value || typeof data.value !== "string") {
    errors.push("Valor é obrigatório e deve ser uma string");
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

  return {
    isValid: errors.length === 0,
    errors,
  };
};
