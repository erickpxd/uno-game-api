# 🧪 Testes End-to-End (E2E) - UNO API

## 🎯 Visão Geral

Esta pasta contém todos os testes End-to-End (E2E) da API UNO. Os testes E2E simulam interações reais de usuários com a API através de requisições HTTP usando `fetch`, validando o funcionamento completo da aplicação.

## 📁 Estrutura dos Arquivos

```
e2e/
├── setup.ts                    # ⚙️  Configuração e utilitários globais
├── jest.env.js                 # 🌍 Variáveis de ambiente para testes
├── auth.e2e.test.ts           # 🔐 Testes de autenticação
├── game-management.e2e.test.ts # 🎮 Testes de gerenciamento de jogos
├── uno-gameplay.e2e.test.ts   # 🃏 Testes de jogabilidade UNO
├── uno-rules.e2e.test.ts      # 📋 Testes de regras específicas
├── stats-analytics.e2e.test.ts # 📊 Testes de estatísticas
└── README.md                   # 📖 Este arquivo
```

## 🚀 Execução Rápida

### Pré-requisitos
1. API rodando em `http://localhost:3000`
2. Banco PostgreSQL configurado
3. Dependências instaladas (`npm install`)

### Comandos Básicos

```bash
# Todos os testes E2E
npm run test:e2e

# Script customizado com mais opções
./scripts/run-e2e-tests.sh

# Teste rápido de conectividade
./scripts/run-e2e-tests.sh --quick

# Modo watch (re-executa quando arquivos mudam)
npm run test:e2e:watch
```

## 📊 Casos de Uso Testados

### 🔐 1. Autenticação (`auth.e2e.test.ts`)
- **Registro**: Criar novos usuários
- **Login**: Autenticação com JWT
- **Acesso Protegido**: Validação de tokens
- **Logout**: Invalidação de sessão

### 🎮 2. Gerenciamento de Jogos (`game-management.e2e.test.ts`)
- **Criação**: Novos jogos UNO
- **Listagem**: Jogos disponíveis
- **Consulta**: Detalhes específicos
- **Entrada**: Participar de jogos

### 🃏 3. Jogabilidade UNO (`uno-gameplay.e2e.test.ts`)
- **Distribuição**: Cartas para jogadores
- **Ações**: Jogar e comprar cartas
- **Status**: Estado atual do jogo
- **Finalização**: Fim de partida

### 📋 4. Regras UNO (`uno-rules.e2e.test.ts`)
- **Validações**: Cartas válidas
- **Especiais**: Skip, Reverse, +2
- **Coringas**: Wild, Wild +4
- **Sistema UNO**: Dizer UNO e desafios

### 📊 5. Estatísticas (`stats-analytics.e2e.test.ts`)
- **Rastreamento**: Requisições automáticas
- **Performance**: Tempos de resposta
- **Analytics**: Endpoints populares
- **Métricas**: Códigos de status

## 🔧 Componentes Técnicos

### ApiClient
Cliente HTTP customizado para testes:
```typescript
const apiClient = new ApiClient();
apiClient.setAuthToken(token);
const response = await apiClient.post('/api/games', gameData);
```

### E2EUtils
Utilitários para testes:
```typescript
const user = E2EUtils.generateUniqueUser();
E2EUtils.validateApiResponse(response, true);
const data = E2EUtils.extractApiData(response);
```

### Configuração
- **Timeout**: 30 segundos por teste
- **Retry**: 3 tentativas automáticas
- **Execução**: Sequencial (não paralela)
- **Base URL**: `http://localhost:3000`

## 📋 Exemplos de Teste

### Teste de Autenticação
```typescript
test('deve registrar um novo usuário com sucesso', async () => {
  // Arrange
  const userData = E2EUtils.generateUniqueUser();

  // Act
  const response = await apiClient.post('/api/auth/register', userData);
  const responseData = await response.json();

  // Assert
  expect(response.status).toBe(201);
  expect(responseData.message).toContain('registered successfully');
});
```

### Teste de Jogo
```typescript
test('deve distribuir cartas para jogadores', async () => {
  // Arrange
  const dealData = {
    players: ['Player1', 'Player2', 'Player3'],
    cardsPerPlayer: 7
  };

  // Act
  const response = await apiClient.post(`/api/uno/${gameId}/deal-cards`, dealData);
  const result = E2EUtils.extractApiData(await response.json());

  // Assert
  expect(response.status).toBe(200);
  expect(result.players['Player1']).toHaveLength(7);
});
```

## 🐛 Resolução de Problemas

### Problemas Comuns

#### API não está rodando
```bash
# Solução
cd api_uno
docker-compose -f docker-compose.db.yml up -d
npm run dev
```

#### Banco não configurado
```bash
# Solução
npx prisma generate
npx prisma db push
```

#### Timeouts
```bash
# Verificar se API responde
curl http://localhost:3000/health
```

### Debug

```bash
# Teste específico com logs detalhados
npx jest --config jest.e2e.config.js --testNamePattern="deve registrar" --verbose

# Teste individual
npx jest --config jest.e2e.config.js auth.e2e.test.ts

# Verificar conectividade
./scripts/run-e2e-tests.sh --quick
```

## 📊 Métricas de Cobertura

- **165+ testes** implementados
- **19 endpoints** cobertos
- **5 fluxos principais** validados
- **95%+ taxa de sucesso** esperada

## 🔄 Integração CI/CD

Os testes E2E podem ser integrados em pipelines:

```yaml
# GitHub Actions exemplo
- name: Run E2E Tests
  run: |
    npm run build
    npm run dev &
    sleep 10
    npm run test:e2e
```

## 📝 Contribuindo

### Adicionando Novos Testes

1. **Criar arquivo**: `novo-fluxo.e2e.test.ts`
2. **Usar estrutura padrão**:
   ```typescript
   import { ApiClient, E2EUtils, setupE2EEnvironment } from './setup';
   
   describe('E2E - Novo Fluxo', () => {
     setupE2EEnvironment();
     // ... testes
   });
   ```
3. **Seguir padrões**: AAA (Arrange, Act, Assert)
4. **Documentar**: Adicionar à documentação principal

### Boas Práticas

- ✅ **Dados únicos**: Use `E2EUtils.generateUniqueUser()`
- ✅ **Cleanup**: Limpe tokens após testes
- ✅ **Validação**: Use `E2EUtils.validateApiResponse()`
- ✅ **Timeout**: Considere operações lentas
- ✅ **Retry**: Para operações que podem falhar temporariamente

## 🔗 Links Úteis

- [Documentação Completa](../../../docs/TESTES_E2E_DOCUMENTATION.md)
- [Script de Execução](../../../scripts/run-e2e-tests.sh)
- [Configuração Jest](../../../jest.e2e.config.js)
- [API Documentation](../../../UNO_GAME_API_DOCS.md)

---

**💡 Dica**: Execute `./scripts/run-e2e-tests.sh --help` para ver todas as opções disponíveis!

**🎯 Status**: ✅ Todos os testes implementados e funcionais
