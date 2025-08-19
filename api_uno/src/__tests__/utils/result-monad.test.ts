import { Result, Success, Failure, success, failure, attempt, combine, validate } from '../../utils/result-monad';

describe('Result Monad', () => {
  describe('Success', () => {
    it('deve criar uma instância de Success', () => {
      const value = 42;
      const result = new Success(value);

      expect(result.isSuccess()).toBe(true);
      expect(result.isFailure()).toBe(false);
    });

    it('deve retornar o valor com getOrElse', () => {
      const value = 42;
      const defaultValue = 0;
      const result = new Success(value);

      expect(result.getOrElse(defaultValue)).toBe(value);
    });

    it('deve retornar null para getError', () => {
      const value = 42;
      const result = new Success(value);

      expect(result.getError()).toBeNull();
    });

    it('deve executar onSuccess no fold', () => {
      const value = 42;
      const result = new Success(value);
      const onSuccess = jest.fn((v) => v * 2);
      const onFailure = jest.fn();

      const folded = result.fold(onSuccess, onFailure);

      expect(onSuccess).toHaveBeenCalledWith(value);
      expect(onFailure).not.toHaveBeenCalled();
      expect(folded).toBe(84);
    });

    it('deve transformar o valor com map', () => {
      const value = 42;
      const result = new Success(value);

      const mapped = result.map(v => v * 2);

      expect(mapped.isSuccess()).toBe(true);
      expect(mapped.getOrElse(0)).toBe(84);
    });

    it('deve capturar erro no map se a função lançar exceção', () => {
      const value = 42;
      const result = new Success(value);

      const mapped = result.map(() => {
        throw new Error('Map error');
      });

      expect(mapped.isFailure()).toBe(true);
      expect(mapped.getError()).toBe('Map error');
    });

    it('deve encadear operações com flatMap', () => {
      const value = 42;
      const result = new Success(value);

      const flatMapped = result.flatMap(v => new Success(v * 2));

      expect(flatMapped.isSuccess()).toBe(true);
      expect(flatMapped.getOrElse(0)).toBe(84);
    });

    it('deve capturar erro no flatMap se a função lançar exceção', () => {
      const value = 42;
      const result = new Success(value);

      const flatMapped = result.flatMap(() => {
        throw new Error('FlatMap error');
      });

      expect(flatMapped.isFailure()).toBe(true);
      expect(flatMapped.getError()).toBe('FlatMap error');
    });
  });

  describe('Failure', () => {
    it('deve criar uma instância de Failure', () => {
      const error = 'Something went wrong';
      const result = new Failure(error);

      expect(result.isSuccess()).toBe(false);
      expect(result.isFailure()).toBe(true);
    });

    it('deve retornar o valor padrão com getOrElse', () => {
      const error = 'Something went wrong';
      const defaultValue = 0;
      const result = new Failure<number>(error);

      expect(result.getOrElse(defaultValue)).toBe(defaultValue);
    });

    it('deve retornar o erro com getError', () => {
      const error = 'Something went wrong';
      const result = new Failure(error);

      expect(result.getError()).toBe(error);
    });

    it('deve executar onFailure no fold', () => {
      const error = 'Something went wrong';
      const result = new Failure<number>(error);
      const onSuccess = jest.fn();
      const onFailure = jest.fn((e) => e.length);

      const folded = result.fold(onSuccess, onFailure);

      expect(onSuccess).not.toHaveBeenCalled();
      expect(onFailure).toHaveBeenCalledWith(error);
      expect(folded).toBe(error.length);
    });

    it('deve retornar Failure no map', () => {
      const error = 'Something went wrong';
      const result = new Failure<number>(error);

      const mapped = result.map(v => v * 2);

      expect(mapped.isFailure()).toBe(true);
      expect(mapped.getError()).toBe(error);
    });

    it('deve retornar Failure no flatMap', () => {
      const error = 'Something went wrong';
      const result = new Failure<number>(error);

      const flatMapped = result.flatMap(v => new Success(v * 2));

      expect(flatMapped.isFailure()).toBe(true);
      expect(flatMapped.getError()).toBe(error);
    });
  });

  describe('Factory functions', () => {
    it('deve criar Success com success function', () => {
      const value = 42;
      const result = success(value);

      expect(result.isSuccess()).toBe(true);
      expect(result.getOrElse(0)).toBe(value);
    });

    it('deve criar Failure com failure function', () => {
      const error = 'Something went wrong';
      const result = failure(error);

      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBe(error);
    });
  });

  describe('attempt function', () => {
    it('deve retornar Success quando função não lança erro', () => {
      const fn = jest.fn(() => 42);

      const result = attempt(fn);

      expect(fn).toHaveBeenCalled();
      expect(result.isSuccess()).toBe(true);
      expect(result.getOrElse(0)).toBe(42);
    });

    it('deve retornar Failure quando função lança Error', () => {
      const fn = jest.fn(() => {
        throw new Error('Test error');
      });

      const result = attempt(fn);

      expect(fn).toHaveBeenCalled();
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBe('Test error');
    });

    it('deve retornar Failure quando função lança string', () => {
      const fn = jest.fn(() => {
        throw 'String error';
      });

      const result = attempt(fn);

      expect(fn).toHaveBeenCalled();
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBe('Unknown error');
    });

    it('deve retornar Failure quando função lança valor desconhecido', () => {
      const fn = jest.fn(() => {
        throw { message: 'Object error' };
      });

      const result = attempt(fn);

      expect(fn).toHaveBeenCalled();
      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBe('Unknown error');
    });
  });

  describe('Chaining operations', () => {
    it('deve encadear múltiplas operações de sucesso', () => {
      const result = success(10)
        .map(x => x * 2)
        .flatMap(x => success(x + 5))
        .map(x => x.toString());

      expect(result.isSuccess()).toBe(true);
      expect(result.getOrElse('')).toBe('25');
    });

    it('deve parar no primeiro erro durante encadeamento', () => {
      const result = success(10)
        .map(x => x * 2)
        .flatMap(() => failure('Error occurred'))
        .map((x: any) => x.toString());

      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBe('Error occurred');
    });
  });

  describe('Success.getValue', () => {
    it('deve retornar o valor interno (linha 67)', () => {
      const value = { id: 1, name: 'Test' };
      const result = new Success(value);

      expect(result.getValue()).toEqual(value);
      expect(result.getValue()).toBe(value);
    });
  });

  describe('Success map com erro', () => {
    it('deve capturar erro em map e retornar Failure', () => {
      const result = new Success(42);
      
      const mapped = result.map(() => {
        throw new Error('Map operation failed');
      });

      expect(mapped.isFailure()).toBe(true);
      expect(mapped.getError()).toBe('Map operation failed');
    });

    it('deve capturar erro não-Error em map', () => {
      const result = new Success(42);
      
      const mapped = result.map(() => {
        throw 'String error';
      });

      expect(mapped.isFailure()).toBe(true);
      expect(mapped.getError()).toBe('Error in map operation');
    });
  });

  describe('Success flatMap com erro', () => {
    it('deve capturar erro em flatMap e retornar Failure', () => {
      const result = new Success(42);
      
      const flatMapped = result.flatMap(() => {
        throw new Error('FlatMap operation failed');
      });

      expect(flatMapped.isFailure()).toBe(true);
      expect(flatMapped.getError()).toBe('FlatMap operation failed');
    });

    it('deve capturar erro não-Error em flatMap', () => {
      const result = new Success(42);
      
      const flatMapped = result.flatMap(() => {
        throw 'String error';
      });

      expect(flatMapped.isFailure()).toBe(true);
      expect(flatMapped.getError()).toBe('Error in flatMap operation');
    });
  });

  describe('combine function (linhas 129-138)', () => {
    it('deve combinar múltiplos Results de sucesso', () => {
      const result1 = success(1);
      const result2 = success(2);
      const result3 = success(3);

      const combined = combine(result1, result2, result3);

      expect(combined.isSuccess()).toBe(true);
      expect(combined.getOrElse([])).toEqual([1, 2, 3]);
    });

    it('deve retornar primeiro erro quando um Result falha (fail-fast)', () => {
      const result1 = success(1);
      const result2 = failure('Error 2');
      const result3 = success(3);

      const combined = combine(result1, result2, result3);

      expect(combined.isFailure()).toBe(true);
      expect(combined.getError()).toBe('Error 2');
    });

    it('deve combinar Results vazios', () => {
      const combined = combine();

      expect(combined.isSuccess()).toBe(true);
      expect(combined.getOrElse([])).toEqual([]);
    });

    it('deve retornar primeiro erro mesmo com múltiplos erros', () => {
      const result1 = failure('Error 1');
      const result2 = failure('Error 2');

      const combined = combine(result1, result2);

      expect(combined.isFailure()).toBe(true);
      expect(combined.getError()).toBe('Error 1');
    });
  });

  describe('validate function (linhas 145-156)', () => {
    it('deve validar múltiplos Results de sucesso', () => {
      const result1 = success(1);
      const result2 = success(2);
      const result3 = success(3);

      const validated = validate(result1, result2, result3);

      expect(validated.isSuccess()).toBe(true);
      expect(validated.getOrElse([])).toEqual([1, 2, 3]);
    });

    it('deve acumular todos os erros quando Results falham', () => {
      const result1 = success(1);
      const result2 = failure('Error 2');
      const result3 = failure('Error 3');
      const result4 = success(4);

      const validated = validate(result1, result2, result3, result4);

      expect(validated.isFailure()).toBe(true);
      expect(validated.getError()).toEqual(['Error 2', 'Error 3']);
    });

    it('deve retornar sucesso quando não há erros', () => {
      const result1 = success(10);
      const result2 = success(20);

      const validated = validate(result1, result2);

      expect(validated.isSuccess()).toBe(true);
      expect(validated.getOrElse([])).toEqual([10, 20]);
    });

    it('deve validar Results vazios', () => {
      const validated = validate();

      expect(validated.isSuccess()).toBe(true);
      expect(validated.getOrElse([])).toEqual([]);
    });

    it('deve acumular um único erro', () => {
      const result1 = success(1);
      const result2 = failure('Single error');

      const validated = validate(result1, result2);

      expect(validated.isFailure()).toBe(true);
      expect(validated.getError()).toEqual(['Single error']);
    });

    it('deve processar apenas erros sem valores de sucesso', () => {
      const result1 = failure('Error 1');
      const result2 = failure('Error 2');

      const validated = validate(result1, result2);

      expect(validated.isFailure()).toBe(true);
      expect(validated.getError()).toEqual(['Error 1', 'Error 2']);
    });
  });
}); 