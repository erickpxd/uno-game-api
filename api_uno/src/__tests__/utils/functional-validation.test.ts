import { 
  validatePlayerPipeline, 
  validatePlayerWithErrors, 
  processPlayerData 
} from '../../utils/functional-validation';

describe('Functional Validation', () => {
  describe('validatePlayerPipeline', () => {
    it('deve validar dados de jogador válidos', () => {
      const validData = {
        name: 'João Silva',
        age: 25,
        email: 'joao@email.com'
      };

      const result = validatePlayerPipeline(validData);

      expect(result.isSuccess()).toBe(true);
      expect(result.getOrElse({ name: '', age: 0, email: '' })).toEqual({
        name: 'João Silva',
        age: 25,
        email: 'joao@email.com'
      });
    });

    it('deve falhar com nome inválido', () => {
      const invalidData = {
        name: '',
        age: 25,
        email: 'joao@email.com'
      };

      const result = validatePlayerPipeline(invalidData);

      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBe('Nome é obrigatório e deve ser uma string não vazia');
    });

    it('deve falhar com nome null', () => {
      const invalidData = {
        name: null,
        age: 25,
        email: 'joao@email.com'
      };

      const result = validatePlayerPipeline(invalidData);

      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBe('Nome é obrigatório e deve ser uma string não vazia');
    });

    it('deve falhar com nome não string', () => {
      const invalidData = {
        name: 123,
        age: 25,
        email: 'joao@email.com'
      };

      const result = validatePlayerPipeline(invalidData);

      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBe('Nome é obrigatório e deve ser uma string não vazia');
    });

    it('deve trimmar o nome válido', () => {
      const validData = {
        name: '  João Silva  ',
        age: 25,
        email: 'joao@email.com'
      };

      const result = validatePlayerPipeline(validData);

      expect(result.isSuccess()).toBe(true);
      expect(result.getOrElse({ name: '', age: 0, email: '' }).name).toBe('João Silva');
    });

    it('deve falhar com idade inválida', () => {
      const invalidData = {
        name: 'João Silva',
        age: -5,
        email: 'joao@email.com'
      };

      const result = validatePlayerPipeline(invalidData);

      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBe('Idade é obrigatória e deve ser um número positivo');
    });

    it('deve falhar com idade null', () => {
      const invalidData = {
        name: 'João Silva',
        age: null,
        email: 'joao@email.com'
      };

      const result = validatePlayerPipeline(invalidData);

      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBe('Idade é obrigatória e deve ser um número positivo');
    });

    it('deve falhar com idade não numérica', () => {
      const invalidData = {
        name: 'João Silva',
        age: '25',
        email: 'joao@email.com'
      };

      const result = validatePlayerPipeline(invalidData);

      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBe('Idade é obrigatória e deve ser um número positivo');
    });

    it('deve falhar com idade muito alta', () => {
      const invalidData = {
        name: 'João Silva',
        age: 150,
        email: 'joao@email.com'
      };

      const result = validatePlayerPipeline(invalidData);

      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBe('Idade deve ser menor que 120 anos');
    });

    it('deve falhar com email inválido', () => {
      const invalidData = {
        name: 'João Silva',
        age: 25,
        email: 'email-invalido'
      };

      const result = validatePlayerPipeline(invalidData);

      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBe('Email deve ter um formato válido');
    });

    it('deve falhar com email null', () => {
      const invalidData = {
        name: 'João Silva',
        age: 25,
        email: null
      };

      const result = validatePlayerPipeline(invalidData);

      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBe('Email é obrigatório e deve ser uma string');
    });

    it('deve falhar com email não string', () => {
      const invalidData = {
        name: 'João Silva',
        age: 25,
        email: 123
      };

      const result = validatePlayerPipeline(invalidData);

      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBe('Email é obrigatório e deve ser uma string');
    });

    it('deve converter email para lowercase', () => {
      const validData = {
        name: 'João Silva',
        age: 25,
        email: 'JOAO@EMAIL.COM'
      };

      const result = validatePlayerPipeline(validData);

      expect(result.isSuccess()).toBe(true);
      expect(result.getOrElse({ name: '', age: 0, email: '' }).email).toBe('joao@email.com');
    });
  });

  describe('validatePlayerWithErrors', () => {
    it('deve retornar ValidationResult válido para dados corretos', () => {
      const validData = {
        name: 'João Silva',
        age: 25,
        email: 'joao@email.com'
      };

      const result = validatePlayerWithErrors(validData);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.data).toEqual({
        name: 'João Silva',
        age: 25,
        email: 'joao@email.com'
      });
    });

    it('deve retornar ValidationResult inválido para dados incorretos', () => {
      const invalidData = {
        name: '',
        age: -5,
        email: 'email-invalido'
      };

      const result = validatePlayerWithErrors(invalidData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Nome é obrigatório e deve ser uma string não vazia');
      expect(result.data).toBeUndefined();
    });

    it('deve coletar múltiplos erros de validação', () => {
      const invalidData = {
        name: null,
        age: 'not-a-number',
        email: 123
      };

      const result = validatePlayerWithErrors(invalidData);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(1);
      expect(result.data).toBeUndefined();
    });
  });

  describe('processPlayerData', () => {
    it('deve processar dados válidos de jogador', () => {
      const validData = {
        name: '  João Silva  ',
        age: 25,
        email: 'JOAO@EMAIL.COM'
      };

      const result = processPlayerData(validData);

      expect(result.isSuccess()).toBe(true);
      const processedData = result.getOrElse({});
      expect(processedData.name).toBe('João Silva');
      expect(processedData.email).toBe('joao@email.com');
      expect(processedData.username).toBeDefined();
      expect(processedData.createdAt).toBeInstanceOf(Date);
    });

    it('deve falhar com dados inválidos', () => {
      const invalidData = {
        name: '',
        age: 25,
        email: 'joao@email.com'
      };

      const result = processPlayerData(invalidData);

      expect(result.isFailure()).toBe(true);
      expect(result.getError()).toBe('Nome é obrigatório e deve ser uma string não vazia');
    });

    it('deve gerar username baseado no nome', () => {
      const validData = {
        name: 'João Silva Costa',
        age: 25,
        email: 'joao@email.com'
      };

      const result = processPlayerData(validData);

      expect(result.isSuccess()).toBe(true);
      const processedData = result.getOrElse({});
      expect(processedData.username).toBe('joão_silva_costa');
    });

    it('deve adicionar timestamp de criação', () => {
      const validData = {
        name: 'João Silva',
        age: 25,
        email: 'joao@email.com'
      };

      const beforeTime = new Date();
      const result = processPlayerData(validData);
      const afterTime = new Date();

      expect(result.isSuccess()).toBe(true);
      const processedData = result.getOrElse({});
      expect(processedData.createdAt).toBeInstanceOf(Date);
      expect(processedData.createdAt.getTime()).toBeGreaterThanOrEqual(beforeTime.getTime());
      expect(processedData.createdAt.getTime()).toBeLessThanOrEqual(afterTime.getTime());
    });

    it('deve processar dados com idade menor que 18 (linha 106)', () => {
      const validData = {
        name: 'João Silva',
        age: 16,
        email: 'joao@email.com'
      };

      const result = processPlayerData(validData);

      expect(result.isSuccess()).toBe(true);
      const processedData = result.getOrElse({});
      expect(processedData.isAdult).toBe(false);
      expect(processedData.category).toBe('minor');
      expect(processedData.displayName).toBe('João Silva (16 anos)');
    });

    it('deve processar dados com idade maior ou igual a 18', () => {
      const validData = {
        name: 'João Silva',
        age: 18,
        email: 'joao@email.com'
      };

      const result = processPlayerData(validData);

      expect(result.isSuccess()).toBe(true);
      const processedData = result.getOrElse({});
      expect(processedData.isAdult).toBe(true);
      expect(processedData.category).toBe('adult');
      expect(processedData.displayName).toBe('João Silva (18 anos)');
    });

    it('deve extrair domínio do email corretamente', () => {
      const validData = {
        name: 'João Silva',
        age: 25,
        email: 'joao@exemplo.com.br'
      };

      const result = processPlayerData(validData);

      expect(result.isSuccess()).toBe(true);
      const processedData = result.getOrElse({});
      expect(processedData.emailDomain).toBe('exemplo.com.br');
    });

    it('deve lidar com email com domínio simples', () => {
      const validData = {
        name: 'João Silva',
        age: 25,
        email: 'joao@exemplo.com'
      };

      const result = processPlayerData(validData);

      expect(result.isSuccess()).toBe(true);
      const processedData = result.getOrElse({});
      expect(processedData.emailDomain).toBe('exemplo.com');
    });
  });
}); 