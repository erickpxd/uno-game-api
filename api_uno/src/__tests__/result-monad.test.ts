import { Result, Success, Failure, success, failure, attempt } from '../utils/result-monad';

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
}); 