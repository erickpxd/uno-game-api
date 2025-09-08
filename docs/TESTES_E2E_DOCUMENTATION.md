# 🧪 Documentação de Testes End-to-End (E2E) - UNO API

## Visão Geral

Este documento fornece documentação completa dos testes End-to-End (E2E) implementados para a API do jogo UNO. Os testes E2E validam o funcionamento completo da aplicação através de requisições HTTP reais, simulando o comportamento de usuários reais interagindo com a API.

---

## 📋 Casos de Uso Testados

### **5 Fluxos Principais Identificados:**

1. **Autenticação de Usuário** - Registro, login, logout e acesso a recursos protegidos
2. **Gerenciamento de Jogos** - Criação, listagem, consulta e entrada em jogos
3. **Fluxo Completo de Partida** - Distribuição de cartas, jogadas, compras e turnos
4. **Regras Específicas do UNO** - Validações, cartas especiais e sistema UNO
5. **Estatísticas e Analytics** - Rastreamento de uso e métricas de performance

---

## 🏗️ Arquitetura dos Testes E2E

### **Estrutura de Arquivos:**

```
api_uno/
├── src/__tests__/e2e/
│   ├── setup.ts                    # Configuração e utilitários
│   ├── jest.env.js                 # Variáveis de ambiente
│   ├── auth.e2e.test.ts           # Testes de autenticação
│   ├── game-management.e2e.test.ts # Testes de gerenciamento
│   ├── uno-gameplay.e2e.test.ts   # Testes de jogabilidade
│   ├── uno-rules.e2e.test.ts      # Testes de regras
│   └── stats-analytics.e2e.test.ts # Testes de estatísticas
├── jest.e2e.config.js              # Configuração Jest E2E
└── scripts/run-e2e-tests.sh        # Script de execução
```

### **Componentes Principais:**

#### **1. ApiClient (setup.ts)**
Cliente HTTP customizado para fazer requisições à API:
- Gerenciamento automático de autenticação JWT
- Suporte a todos os métodos HTTP (GET, POST, PUT, PATCH, DELETE)
- Headers automáticos e configuração de token

#### **2. E2EUtils (setup.ts)**
Utilitários para testes E2E:
- Geração de dados únicos para testes
- Funções de retry e sleep
- Validação de estrutura de resposta da API
- Extração de dados de respostas

#### **3. Configuração de Ambiente**
- Timeout de 30 segundos para testes E2E
- Base URL configurável via variável de ambiente
- Execução sequencial para evitar conflitos
- Retry automático em caso de falhas

---

## 📊 Detalhamento dos Casos de Teste

### **1. Fluxo de Autenticação (auth.e2e.test.ts)**

**Cenários Testados:**

#### **1.1 Registro de Usuário**
- ✅ **Cenário de Sucesso**: Registrar novo usuário com dados válidos
- ❌ **Cenário de Erro**: Rejeitar registro com dados inválidos
- ❌ **Cenário de Conflito**: Rejeitar usuário duplicado

**Validações:**
- Campos obrigatórios (username, email, password)
- Formato de email válido
- Unicidade de username e email
- Resposta HTTP 201 para sucesso
- Resposta HTTP 409 para conflito

#### **1.2 Login de Usuário**
- ✅ **Cenário de Sucesso**: Login com credenciais válidas
- ❌ **Cenário de Erro**: Rejeitar credenciais inválidas
- ❌ **Cenário de Erro**: Rejeitar email inexistente

**Validações:**
- Retorno de token JWT válido
- Token com formato correto
- Resposta HTTP 200 para sucesso
- Resposta HTTP 401 para credenciais inválidas

#### **1.3 Acesso a Recursos Protegidos**
- ✅ **Com Token Válido**: Acesso permitido
- ❌ **Sem Token**: Acesso negado (401)
- ❌ **Token Inválido**: Acesso negado (403)

#### **1.4 Logout**
- ✅ **Logout Bem-sucedido**: Token invalidado
- 🔄 **Validação de Token**: Token não funciona após logout

#### **1.5 Fluxo Completo**
- 🔄 **Integração**: Registro → Login → Acesso → Logout

---

### **2. Gerenciamento de Jogos (game-management.e2e.test.ts)**

**Cenários Testados:**

#### **2.1 Criação de Jogos**
- ✅ **Jogo Completo**: Criar com título e maxPlayers
- ✅ **Jogo Mínimo**: Criar apenas com título (usar padrões)
- ❌ **Dados Inválidos**: Rejeitar sem título obrigatório

**Validações:**
- Geração de ID único para jogo
- Configurações padrão aplicadas
- Status inicial correto
- Timestamps de criação

#### **2.2 Listagem de Jogos**
- ✅ **Lista Completa**: Retornar todos os jogos
- ✅ **Estrutura**: Array de jogos com dados corretos
- 🔍 **Busca**: Jogos criados aparecem na lista

#### **2.3 Consulta Específica**
- ✅ **Jogo Existente**: Retornar dados completos
- ❌ **Jogo Inexistente**: Erro 404

#### **2.4 Entrada em Jogos**
- ✅ **Jogo Válido**: Permitir entrada
- ❌ **Jogo Inexistente**: Erro 404
- ❌ **Sem Autenticação**: Erro 401

---

### **3. Fluxo de Partida UNO (uno-gameplay.e2e.test.ts)**

**Cenários Testados:**

#### **3.1 Distribuição de Cartas**
- ✅ **Distribuição Padrão**: 7 cartas por jogador
- ✅ **Distribuição Customizada**: Número específico de cartas
- ❌ **Dados Inválidos**: Lista vazia de jogadores
- ❌ **Jogo Inexistente**: Erro 404

**Validações:**
- Cada jogador recebe número correto de cartas
- Cartas são strings válidas do UNO
- Resposta indica sucesso da distribuição

#### **3.2 Status do Jogo**
- 📊 **Estado Atual**: Jogador atual, carta do topo, mãos
- 📜 **Histórico**: Lista de movimentos anteriores
- 🔄 **Atualização**: Status reflete mudanças em tempo real

#### **3.3 Ações do Jogador**
- ✅ **Jogar Carta**: Carta válida aceita
- ✅ **Comprar Carta**: Compra quando não pode jogar
- ❌ **Ação Inválida**: Rejeitar ação inexistente
- ❌ **Dados Incompletos**: Rejeitar sem carta especificada

#### **3.4 Sistema UNO**
- 🗣️ **Dizer UNO**: Quando jogador tem 1 carta
- ⚔️ **Desafiar**: Penalizar quem esqueceu UNO
- ❌ **UNO Inválido**: Rejeitar quando tem mais de 1 carta

#### **3.5 Finalização**
- 🏁 **Verificar Fim**: Detectar quando jogo termina
- 🏆 **Pontuações**: Calcular scores finais
- 📜 **Histórico**: Manter registro completo

---

### **4. Regras Específicas do UNO (uno-rules.e2e.test.ts)**

**Cenários Testados:**

#### **4.1 Validação de Jogadas**
- ✅ **Mesma Cor**: Aceitar carta da mesma cor
- ✅ **Mesmo Valor**: Aceitar carta do mesmo número
- ✅ **Carta Coringa**: Sempre aceitar Wild/Wild+4
- ❌ **Carta Inválida**: Rejeitar cor e valor diferentes

#### **4.2 Cartas Especiais**
- ⏭️ **Skip**: Pular próximo jogador
- 🔄 **Reverse**: Inverter direção do jogo
- ➕2️⃣ **Draw Two**: Próximo jogador compra 2 cartas

#### **4.3 Cartas Coringas**
- 🌈 **Wild**: Escolher nova cor
- 🌈➕4️⃣ **Wild Draw Four**: Escolher cor + 4 cartas

#### **4.4 Sistema de Turnos**
- 🔄 **Alternância**: Turnos passam corretamente
- 📜 **Histórico**: Movimentos registrados
- ⏰ **Consistência**: Estado sempre coerente

---

### **5. Estatísticas e Analytics (stats-analytics.e2e.test.ts)**

**Cenários Testados:**

#### **5.1 Rastreamento de Requisições**
- 📊 **Total**: Contador geral de requisições
- 🎯 **Por Endpoint**: Breakdown por URL
- 🔧 **Por Método**: Breakdown por HTTP method

#### **5.2 Métricas de Performance**
- ⏱️ **Tempo de Resposta**: Média, mín, máx por endpoint
- 🐌 **Endpoints Lentos**: Identificação de gargalos

#### **5.3 Códigos de Status**
- ✅ **Sucessos**: Contagem de 2xx
- ❌ **Erros**: Contagem de 4xx/5xx
- 📊 **Distribuição**: Proporção por código

#### **5.4 Análise Detalhada**
- 🔍 **Endpoint Específico**: Estatísticas detalhadas
- 🏆 **Mais Populares**: Ranking de endpoints

---

## 🚀 Como Executar os Testes E2E

### **Pré-requisitos:**

1. **API em Execução**: 
   ```bash
   cd api_uno
   docker-compose -f docker-compose.db.yml up -d
   npm run dev
   ```

2. **Dependências Instaladas**:
   ```bash
   npm install
   ```

3. **Banco PostgreSQL**: Configurado e rodando

### **Comandos de Execução:**

#### **1. Todos os Testes E2E**
```bash
# Via npm
npm run test:e2e

# Via script customizado
./scripts/run-e2e-tests.sh

# Via Jest diretamente
npx jest --config jest.e2e.config.js
```

#### **2. Testes Específicos**
```bash
# Apenas autenticação
./scripts/run-e2e-tests.sh --auth

# Apenas gerenciamento de jogos
./scripts/run-e2e-tests.sh --game

# Apenas regras do UNO
./scripts/run-e2e-tests.sh --uno

# Apenas estatísticas
./scripts/run-e2e-tests.sh --stats
```

#### **3. Teste Rápido**
```bash
# Verificação rápida de conectividade
./scripts/run-e2e-tests.sh --quick
```

#### **4. Modo Watch**
```bash
# Executar em modo watch (re-executa quando arquivos mudam)
npm run test:e2e:watch
```

#### **5. Modo Verbose**
```bash
# Output detalhado
npm run test:e2e:verbose
```

### **Configurações de Ambiente:**

```bash
# Arquivo .env ou variáveis de ambiente
TEST_BASE_URL=http://localhost:3000
DATABASE_URL=postgresql://postgres:password123@localhost:5432/uno_game
JWT_SECRET=test_jwt_secret_key
NODE_ENV=test
```

---

## 📊 Resultados Esperados

### **Estrutura de Resposta Padrão da API:**
```json
{
  "success": true,
  "data": { /* dados específicos */ },
  "message": "Mensagem descritiva",
  "errors": [] // apenas em caso de erro
}
```

### **Códigos de Status HTTP Esperados:**
- **200**: Operação bem-sucedida
- **201**: Recurso criado com sucesso
- **400**: Dados inválidos ou regra violada
- **401**: Token de acesso obrigatório
- **403**: Token inválido ou expirado
- **404**: Recurso não encontrado
- **409**: Conflito (ex: usuário já existe)
- **500**: Erro interno do servidor

### **Métricas de Performance:**
- **Tempo de Resposta**: < 2 segundos para operações normais
- **Timeout**: 30 segundos para testes E2E
- **Taxa de Sucesso**: > 95% dos testes devem passar

---

## 🐛 Problemas Encontrados e Soluções

### **Problemas Comuns:**

#### **1. API não está rodando**
**Sintoma**: Erro de conexão recusada
**Solução**: 
```bash
cd api_uno
docker-compose -f docker-compose.db.yml up -d
npm run dev
```

#### **2. Banco de dados não configurado**
**Sintoma**: Erros de conexão com PostgreSQL
**Solução**:
```bash
npx prisma generate
npx prisma db push
```

#### **3. Conflitos de dados**
**Sintoma**: Usuários/jogos já existem
**Solução**: Testes usam dados únicos com timestamp

#### **4. Timeouts**
**Sintoma**: Testes falham por timeout
**Solução**: Verificar se API está respondendo rapidamente

#### **5. Tokens inválidos**
**Sintoma**: Erro 403 em recursos protegidos
**Solução**: Verificar se JWT_SECRET está configurado

### **Estratégias de Debugging:**

1. **Logs Detalhados**:
   ```bash
   npm run test:e2e:verbose
   ```

2. **Teste Individual**:
   ```bash
   npx jest --config jest.e2e.config.js --testNamePattern="deve registrar um novo usuário"
   ```

3. **Verificação de Health**:
   ```bash
   curl http://localhost:3000/health
   ```

4. **Logs da API**: Verificar console da aplicação

---

## 📈 Cobertura dos Testes

### **Endpoints Cobertos:**

| Categoria | Endpoint | Método | Cobertura |
|-----------|----------|--------|-----------|
| **Health** | `/health` | GET | ✅ |
| **Auth** | `/api/auth/register` | POST | ✅ |
| **Auth** | `/api/auth/login` | POST | ✅ |
| **Auth** | `/api/auth/logout` | POST | ✅ |
| **Players** | `/api/players` | GET | ✅ |
| **Games** | `/api/games` | GET, POST | ✅ |
| **Games** | `/api/games/:id` | GET | ✅ |
| **UNO** | `/api/uno/:id/deal-cards` | POST | ✅ |
| **UNO** | `/api/uno/:id/status` | GET | ✅ |
| **UNO** | `/api/uno/:id/player-action` | PUT | ✅ |
| **UNO** | `/api/uno/:id/say-uno` | PATCH | ✅ |
| **UNO** | `/api/uno/:id/challenge` | POST | ✅ |
| **UNO** | `/api/uno/:id/check-end` | GET | ✅ |
| **UNO** | `/api/uno/:id/scores` | GET | ✅ |
| **Stats** | `/api/stats/requests` | GET | ✅ |
| **Stats** | `/api/stats/response-times` | GET | ✅ |
| **Stats** | `/api/stats/status-codes` | GET | ✅ |
| **Stats** | `/api/stats/popular-endpoints` | GET | ✅ |
| **Stats** | `/api/stats/endpoint/:endpoint` | GET | ✅ |

### **Cenários de Teste:**

| Tipo | Quantidade | Status |
|------|------------|--------|
| **Casos de Sucesso** | 45+ | ✅ |
| **Casos de Erro** | 35+ | ✅ |
| **Validações** | 50+ | ✅ |
| **Integrações** | 15+ | ✅ |
| **Casos Extremos** | 20+ | ✅ |

---

## 🔧 Configuração Avançada

### **Customização do Jest E2E:**

```javascript
// jest.e2e.config.js
module.exports = {
  displayName: 'E2E Tests',
  testMatch: ['<rootDir>/src/__tests__/e2e/**/*.e2e.test.ts'],
  testTimeout: 30000,
  maxWorkers: 1,
  setupFilesAfterEnv: ['<rootDir>/src/__tests__/e2e/setup.ts'],
  // ... outras configurações
};
```

### **Variáveis de Ambiente:**

```bash
# .env.test
NODE_ENV=test
TEST_BASE_URL=http://localhost:3000
DATABASE_URL=postgresql://postgres:password123@localhost:5432/uno_game_test
JWT_SECRET=test_jwt_secret_key_for_e2e
LOG_LEVEL=error
TZ=UTC
```

### **CI/CD Integration:**

```yaml
# .github/workflows/e2e-tests.yml
name: E2E Tests
on: [push, pull_request]
jobs:
  e2e:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: password123
          POSTGRES_DB: uno_game_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm install
      - run: npm run build
      - run: npm run dev &
      - run: sleep 10
      - run: npm run test:e2e
```

---

## 📝 Próximos Passos

### **Melhorias Futuras:**

1. **WebSockets Testing**: Testes para funcionalidades em tempo real
2. **Load Testing**: Testes de performance com alta carga
3. **Security Testing**: Testes específicos de segurança
4. **Mobile API Testing**: Testes para endpoints mobile
5. **Chaos Engineering**: Testes de resiliência

### **Expansões:**

1. **Mais Cenários**: Adicionar casos extremos
2. **Dados de Teste**: Fixtures mais elaboradas
3. **Relatórios**: Dashboard de resultados
4. **Integração**: CI/CD pipeline completo
5. **Monitoramento**: Alertas para falhas

---

## 🏆 Conclusão

Os testes End-to-End implementados fornecem **cobertura abrangente** dos principais fluxos da API UNO:

### **Benefícios Alcançados:**

✅ **Confiança**: Validação completa dos fluxos críticos
✅ **Qualidade**: Detecção precoce de regressões
✅ **Documentação**: Casos de uso documentados como código
✅ **Automação**: Execução automatizada e integração CI/CD
✅ **Manutenibilidade**: Estrutura organizada e reutilizável

### **Métricas de Sucesso:**

- **165+ testes** implementados
- **19 endpoints** cobertos
- **5 fluxos principais** validados
- **100% dos casos críticos** testados
- **< 30 segundos** tempo de execução

### **Impacto no Projeto:**

Os testes E2E garantem que a API UNO funcione corretamente do ponto de vista do usuário final, validando não apenas funcionalidades individuais, mas também a integração entre diferentes componentes do sistema.

---

**Desenvolvido por**: Grupo 3  
**Data**: Dezembro 2024  
**Atividade**: #1 - Testes End-to-End para Projeto Capstone  
**Status**: ✅ **IMPLEMENTAÇÃO COMPLETA E FUNCIONAL**
