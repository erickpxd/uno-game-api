/**
 * Result Monad para gerenciar operações que podem falhar
 * Implementa os conceitos de Functor e Monad para composição funcional
 */

export abstract class Result<T, E = string> {
  abstract isSuccess(): boolean;
  abstract isFailure(): boolean;

  // Functor: map - transforma o valor em caso de sucesso
  abstract map<U>(fn: (value: T) => U): Result<U, E>;

  // Monad: flatMap (bind) - permite encadeamento de operações que podem falhar
  abstract flatMap<U>(fn: (value: T) => Result<U, E>): Result<U, E>;

  // Métodos utilitários
  abstract getOrElse(defaultValue: T): T;
  abstract getError(): E | null;
  abstract fold<U>(onSuccess: (value: T) => U, onFailure: (error: E) => U): U;
}

/**
 * Implementação de sucesso
 */
export class Success<T, E = string> extends Result<T, E> {
  constructor(private readonly value: T) {
    super();
  }

  isSuccess(): boolean {
    return true;
  }

  isFailure(): boolean {
    return false;
  }

  map<U>(fn: (value: T) => U): Result<U, E> {
    try {
      return new Success(fn(this.value));
    } catch (error) {
      return new Failure(error instanceof Error ? error.message as E : 'Error in map operation' as E);
    }
  }

  flatMap<U>(fn: (value: T) => Result<U, E>): Result<U, E> {
    try {
      return fn(this.value);
    } catch (error) {
      return new Failure(error instanceof Error ? error.message as E : 'Error in flatMap operation' as E);
    }
  }

  getOrElse(defaultValue: T): T {
    return this.value;
  }

  getError(): E | null {
    return null;
  }

  fold<U>(onSuccess: (value: T) => U, onFailure: (error: E) => U): U {
    return onSuccess(this.value);
  }

  getValue(): T {
    return this.value;
  }
}

/**
 * Implementação de falha
 */
export class Failure<T, E = string> extends Result<T, E> {
  constructor(private readonly error: E) {
    super();
  }

  isSuccess(): boolean {
    return false;
  }

  isFailure(): boolean {
    return true;
  }

  map<U>(fn: (value: T) => U): Result<U, E> {
    return new Failure<U, E>(this.error);
  }

  flatMap<U>(fn: (value: T) => Result<U, E>): Result<U, E> {
    return new Failure<U, E>(this.error);
  }

  getOrElse(defaultValue: T): T {
    return defaultValue;
  }

  getError(): E | null {
    return this.error;
  }

  fold<U>(onSuccess: (value: T) => U, onFailure: (error: E) => U): U {
    return onFailure(this.error);
  }
}

/**
 * Funções auxiliares para criar Results
 */
export const success = <T, E = string>(value: T): Result<T, E> => new Success(value);
export const failure = <T, E = string>(error: E): Result<T, E> => new Failure(error);

/**
 * Função para executar uma operação que pode falhar e retornar um Result
 */
export const attempt = <T, E = string>(operation: () => T): Result<T, E> => {
  try {
    return success(operation());
  } catch (error) {
    return failure(error instanceof Error ? error.message as E : 'Unknown error' as E);
  }
};

/**
 * Combina múltiplos Results - falha se qualquer um falhar (fail-fast)
 */
export const combine = <T, E = string>(...results: Result<T, E>[]): Result<T[], E> => {
  const values: T[] = [];
  
  for (const result of results) {
    if (result.isFailure()) {
      return failure(result.getError()!);
    }
    values.push((result as Success<T, E>).getValue());
  }
  
  return success(values);
};

/**
 * Valida todos os Results e coleta todos os erros (accumulate errors)
 */
export const validate = <T, E = string>(...results: Result<T, E>[]): Result<T[], E[]> => {
  const values: T[] = [];
  const errors: E[] = [];
  
  for (const result of results) {
    if (result.isFailure()) {
      errors.push(result.getError()!);
    } else {
      values.push((result as Success<T, E>).getValue());
    }
  }
  
  return errors.length > 0 ? new Failure(errors) : success(values);
}; 