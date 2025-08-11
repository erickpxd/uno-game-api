export interface Player {
  id?: string;
  name: string;
  age: number;
  email: string;
  username?: string;
  password?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Game {
  id?: string;
  title: string;
  status: string;
  maxPlayers: number;
  createdAt?: Date;
}

export interface Card {
  id?: string;
  color: string;
  value: string;
  gameId: string;
  createdAt?: Date;
}

export interface Score {
  id?: string;
  playerId: string;
  gameId: string;
  score: number;
  timestamp?: Date;
}

export interface ValidationResult<T = any> {
  isValid: boolean;
  errors: string[];
  validatedData?: T;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data: T | null;
  message: string;
  errors: string[];
}
