import { Result, success, failure } from './result-monad';
import { ValidationResult } from '../types';

/**
 * VALIDAÇÃO FUNCIONAL FUNCIONANDO COM RESULT MONAD
 * Esta versão simplificada demonstra o uso prático de Monads
 */

// Validações individuais que retornam Result
const validatePlayerName = (name: any): Result<string, string> => {
  if (!name || typeof name !== "string" || name.length === 0) {
    return failure("Nome é obrigatório e deve ser uma string não vazia");
  }
  return success(name.trim());
};

const validatePlayerAge = (age: any): Result<number, string> => {
  if (!age || typeof age !== "number" || age < 0) {
    return failure("Idade é obrigatória e deve ser um número positivo");
  }
  if (age > 120) {
    return failure("Idade deve ser menor que 120 anos");
  }
  return success(age);
};

const validatePlayerEmail = (email: any): Result<string, string> => {
  if (!email || typeof email !== "string") {
    return failure("Email é obrigatório e deve ser uma string");
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return failure("Email deve ter um formato válido");
  }
  
  return success(email.toLowerCase());
};

/**
 * PIPELINE FUNCIONAL QUE FUNCIONA - usando flatMap (encadeamento monádico)
 * Este é o exemplo principal do Result Monad em ação
 */
export const validatePlayerPipeline = (data: any): Result<{name: string, age: number, email: string}, string> => {
  return validatePlayerName(data.name)
    .flatMap(name => 
      validatePlayerAge(data.age)
        .flatMap(age => 
          validatePlayerEmail(data.email)
            .map(email => ({ name, age, email }))
        )
    );
};

/**
 * VALIDAÇÃO COM ACÚMULO DE ERROS - versão funcional melhorada
 */
export const validatePlayerWithErrors = (data: any): {isValid: boolean, errors: string[], data?: any} => {
  const nameResult = validatePlayerName(data.name);
  const ageResult = validatePlayerAge(data.age);
  const emailResult = validatePlayerEmail(data.email);
  
  const errors: string[] = [];
  const values: any = {};
  
  if (nameResult.isFailure()) {
    errors.push(nameResult.getError()!);
  } else {
    values.name = nameResult.fold(val => val, () => '');
  }
  
  if (ageResult.isFailure()) {
    errors.push(ageResult.getError()!);
  } else {
    values.age = ageResult.fold(val => val, () => 0);
  }
  
  if (emailResult.isFailure()) {
    errors.push(emailResult.getError()!);
  } else {
    values.email = emailResult.fold(val => val, () => '');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    data: errors.length === 0 ? values : undefined
  };
};

/**
 * TRANSFORMAÇÃO COM RESULT MONAD - Exemplo prático
 */
export const processPlayerData = (data: any): Result<any, string> => {
  return validatePlayerPipeline(data)
    .map(player => ({
      ...player,
      username: player.name.toLowerCase().replace(/\s+/g, '_'),
      isAdult: player.age >= 18,
      emailDomain: player.email.split('@')[1],
      createdAt: new Date()
    }))
    .map(player => ({
      ...player,
      displayName: `${player.name} (${player.age} anos)`,
      category: player.isAdult ? 'adult' : 'minor'
    }));
}; 