# 🧪 Estrutura de Testes - API UNO

## 📁 Organização das Pastas de Teste

Este diretório contém todos os testes automatizados da API UNO, organizados por camadas arquiteturais para facilitar manutenção e navegação.

## 🗂️ Estrutura das Pastas

### 📂 **`controllers/`** - Testes dos Controllers
- **`auth-controller.test.ts`** - Testes do AuthController
- **`card-controller.test.ts`** - Testes do CardController  
- **`game-controller.test.ts`** - Testes do GameController
- **`player-controller.test.ts`** - Testes do PlayerController
- **`score-controller.test.ts`** - Testes do ScoreController

### 📂 **`services/`** - Testes dos Services
- **`auth-service.test.ts`** - Testes do AuthService
- **`card-service.test.ts`** - Testes do CardService
- **`game-service-basic.test.ts`** - Testes básicos do GameService
- **`player-service.test.ts`** - Testes do PlayerService
- **`score-service.test.ts`** - Testes do ScoreService

### 📂 **`repositories/`** - Testes dos Repositories
- **`auth-repository.test.ts`** - Testes do AuthRepository
- **`card-repository.test.ts`** - Testes do CardRepository
- **`game-repository.test.ts`** - Testes do GameRepository
- **`player-repository.test.ts`** - Testes do PlayerRepository
- **`score-repository.test.ts`** - Testes do ScoreRepository

### 📂 **`middleware/`** - Testes dos Middlewares
- **`auth-middleware.test.ts`** - Testes do AuthMiddleware
- **`error-handler.test.ts`** - Testes do ErrorHandler
- **`logger.test.ts`** - Testes do Logger
- **`middleware.test.ts`** - Testes gerais de middleware
- **`not-found.test.ts`** - Testes do NotFoundHandler
- **`validation.test.ts`** - Testes do ValidationMiddleware

### 📂 **`utils/`** - Testes das Utilitárias
- **`auth-utils.test.ts`** - Testes das funções de autenticação
- **`complete-validation.test.ts`** - Testes completos de validação
- **`functional-validation.test.ts`** - Testes da validação funcional
- **`result-monad.test.ts`** - Testes do Result Monad
- **`types.test.ts`** - Testes dos tipos TypeScript
- **`utils.test.ts`** - Testes das funções utilitárias
- **`validation.test.ts`** - Testes das validações

### 📂 **`routes/`** - Testes das Rotas
- **`routes-config.test.ts`** - Testes da configuração de rotas
- **`routes-functions.test.ts`** - Testes das funções das rotas

### 📂 **`integration/`** - Testes de Integração
- **`app.test.ts`** - Testes de integração da aplicação

## 🎯 Cobertura de Testes Atual

### 📊 **Metas de 80% ALCANÇADAS:**

- **✅ Statements:** 91.92% (META SUPERADA!)
- **✅ Branches:** 94.84% (META SUPERADA!)  
- **✅ Lines:** 94.73% (META SUPERADA!)
- **✅ Functions:** 84.15% (META SUPERADA!)

### 🏆 **Total de Testes:** 517 testes passando

## 🚀 Como Executar os Testes

### Executar todos os testes:
```bash
npm test
```

### Executar testes com cobertura:
```bash
npm run test:coverage
```

### Executar testes de uma pasta específica:
```bash
npm test -- src/__tests__/controllers/
npm test -- src/__tests__/services/
npm test -- src/__tests__/repositories/
```

### Executar um arquivo específico:
```bash
npm test -- src/__tests__/controllers/auth-controller.test.ts
```

## 📝 Convenções de Nomenclatura

- **Arquivos de teste:** `nome-do-arquivo.test.ts`
- **Descrever funcionalidade:** `describe('Nome da Funcionalidade')`
- **Testes específicos:** `it('deve fazer algo específico')`
- **Testes de erro:** `it('deve rejeitar quando...')`

## 🔧 Manutenção

- **Adicionar novos testes:** Criar arquivo `.test.ts` na pasta apropriada
- **Organizar testes:** Sempre agrupar testes relacionados em `describe()`
- **Mocking:** Usar mocks para dependências externas
- **Cobertura:** Manter cobertura acima de 80% em todas as categorias

