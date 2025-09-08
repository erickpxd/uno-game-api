# Relatório da Tarefa - Jogo UNO API

## Resumo da Implementação

Este documento apresenta o relatório completo da tarefa de desenvolvimento do jogo UNO, conforme solicitado. O projeto implementa toda a lógica do jogo UNO através de uma API RESTful, com demonstração via Postman e Swagger.

---

## 1. BACKEND - Lógica Completa do Jogo UNO

### 1.1 Funcionalidades Implementadas

**Sistema de Cartas Completo:**
- Baralho UNO com 108 cartas
- Cartas numéricas: 0-9 em 4 cores (76 cartas)
- Cartas especiais: Skip, Reverse, Draw Two (24 cartas)
- Cartas coringas: Wild e Wild Draw Four (8 cartas)
- Distribuição automática de 7 cartas por jogador

**Regras do UNO Implementadas:**
- Validação de jogadas (mesma cor ou valor)
- Sistema de turnos com direção (horário/anti-horário)
- Cartas especiais funcionais:
  - Skip: pula próximo jogador
  - Reverse: inverte direção
  - Draw Two: próximo jogador compra 2 cartas
  - Wild: escolher nova cor
  - Wild Draw Four: escolher cor + 4 cartas
- Sistema "UNO": dizer UNO com 1 carta
- Desafios entre jogadores
- Penalidades automáticas (+2 cartas por esquecer UNO)
- Detecção automática de fim de jogo
- Sistema de pontuação

**Funcionalidades Técnicas:**
- Autenticação JWT
- Validações robustas
- Sistema de logs
- Cache inteligente
- Tracking de API
- Testes automatizados (100+ testes)

### 1.2 Endpoints da API

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/api/auth/register` | POST | Registrar jogador |
| `/api/auth/login` | POST | Login do jogador |
| `/api/games` | POST | Criar novo jogo |
| `/api/uno/:gameId/deal-cards` | POST | Distribuir cartas |
| `/api/uno/:gameId/player-action` | PUT | Jogar carta ou comprar |
| `/api/uno/:gameId/say-uno` | PATCH | Dizer UNO |
| `/api/uno/:gameId/challenge` | POST | Desafiar jogador |
| `/api/uno/:gameId/status` | GET | Status atual do jogo |
| `/api/uno/:gameId/history` | GET | Histórico de jogadas |
| `/api/uno/:gameId/scores` | GET | Pontuações atuais |
| `/api/uno/:gameId/check-end` | GET | Verificar fim do jogo |

### 1.3 Fluxo Ordenado das Ações

**Sequência Completa de um Jogo:**

1. **Preparação:**
   - Registrar jogadores (`POST /api/auth/register`)
   - Fazer login (`POST /api/auth/login`)
   - Criar jogo (`POST /api/games`)

2. **Início da Partida:**
   - Distribuir cartas (`POST /api/uno/:gameId/deal-cards`)
   - Verificar status inicial (`GET /api/uno/:gameId/status`)

3. **Loop Principal do Jogo:**
   ```
   Para cada turno:
   ├── Verificar status do jogo
   ├── Jogador atual tenta jogar carta OU compra carta
   ├── Aplicar efeitos de cartas especiais
   ├── Verificar regra do UNO (1 carta restante)
   ├── Possível desafio entre jogadores
   ├── Verificar fim de jogo (0 cartas)
   └── Passar para próximo jogador
   ```

4. **Finalização:**
   - Detectar vencedor automaticamente
   - Calcular pontuações finais
   - Registrar histórico completo

### 1.4 Tecnologias Utilizadas

- **Backend:** Node.js + TypeScript + Express
- **Banco de Dados:** PostgreSQL + Prisma ORM
- **Autenticação:** JWT + bcrypt
- **Testes:** Jest (100+ testes)
- **Documentação:** Swagger UI
- **Containerização:** Docker + Docker Compose
- **Logs:** Winston com rotação diária

---

## 2. DEMONSTRAÇÃO E TESTES

### 2.1 Swagger UI

**Acesso:** `http://localhost:3000/api-docs`

A API possui documentação interativa completa no Swagger UI, permitindo:
- Teste de todos os endpoints
- Visualização de schemas
- Exemplos de requisições e respostas
- Interface amigável para demonstração

### 2.2 Coleção Postman

**Arquivo:** `UNO_API_Postman_Collection.json`

A coleção Postman inclui:
- **39 requisições** organizadas por categoria
- **Variáveis de ambiente** configuradas
- **Testes automatizados** em JavaScript
- **Fluxo completo** de jogo documentado
- **Scripts de validação** de respostas

**Categorias da Coleção:**
1. **Autenticação** - Login, registro, logout
2. **Gerenciamento de Jogos** - Criar, listar, entrar
3. **Distribuição de Cartas** - Deal cards, embaralhar
4. **Jogabilidade** - Jogar, comprar, validar
5. **Sistema UNO** - Dizer UNO, desafios
6. **Status e Histórico** - Status, scores, histórico
7. **Gerenciamento de Jogadores** - CRUD completo

### 2.3 Como Testar

**Passo a Passo:**

1. **Iniciar a API:**
   ```bash
   cd api_uno
   docker-compose -f docker-compose.db.yml up -d
   npm install
   npm run dev
   ```

2. **Testar via Swagger:**
   - Acessar `http://localhost:3000/api-docs`
   - Seguir sequência: Auth → Games → UNO endpoints

3. **Testar via Postman:**
   - Importar `UNO_API_Postman_Collection.json`
   - Configurar variável `base_url = http://localhost:3000`
   - Executar requests na ordem sugerida

**Sequência de Teste Recomendada:**
```
1. Health Check
2. Registrar 3 jogadores
3. Login do primeiro jogador
4. Criar jogo
5. Distribuir cartas (7 por jogador)
6. Ver status inicial
7. Simular turnos de jogo:
   - Jogar cartas válidas
   - Comprar quando necessário
   - Dizer UNO quando aplicável
   - Desafiar jogadores
8. Verificar fim de jogo
9. Ver pontuações finais
```

---

## 3. VALIDAÇÕES E MECÂNICAS

### 3.1 Sistema de Validações

**Validações Implementadas:**
- Verificação de turno do jogador
- Validação de cartas (cor/valor compatível)
- Estado do jogo (deve estar ACTIVE)
- Existência de jogo e jogadores
- Regras específicas do UNO
- Autenticação JWT obrigatória

### 3.2 Mecânicas Avançadas

**Recursos Especiais:**
- **Recursão:** Distribuição igual de cartas
- **Estado Persistente:** Todos os dados salvos no banco
- **Transações:** Operações atômicas
- **Cache:** Otimização de performance
- **Logs:** Rastreamento completo de ações
- **Analytics:** Métricas de uso da API

---

## 4. INTERFACE GRÁFICA

### 4.1 Status da Interface

**NÃO IMPLEMENTADA**

Conforme definido na tarefa, **não foi desenvolvida interface gráfica**. A demonstração do jogo é realizada exclusivamente através de:

- **Swagger UI** - Interface web para testes
- **Postman Collection** - Automação de testes
- **Scripts bash** - Testes via linha de comando

### 4.2 Demonstração Funcional

O jogo está **100% funcional** e pode ser completamente jogado através da API, incluindo:
- Todas as regras do UNO
- Validações completas
- Sistema de turnos
- Cartas especiais
- Sistema UNO e desafios
- Pontuação e fim de jogo

---

## 5. RESULTADOS E CONCLUSÕES

### 5.1 Objetivos Alcançados

**Backend Completo:**
- Todas as regras do UNO implementadas
- API RESTful robusta e documentada
- Sistema de validações abrangente
- Testes automatizados com alta cobertura
- Arquitetura limpa e escalável

**Demonstração Efetiva:**
- Swagger UI para testes interativos
- Postman Collection para automação
- Documentação técnica completa
- Scripts de teste automatizados

### 5.2 Métricas do Projeto

| Métrica | Valor |
|---------|-------|
| **Endpoints** | 12+ funcionais |
| **Testes** | 100+ automatizados |
| **Cobertura** | ~80% do código |
| **Cartas** | 108 (baralho completo) |
| **Regras** | 100% implementadas |
| **Arquivos** | ~200 TypeScript |
| **Linhas** | ~15.000 código |

### 5.3 Qualidade Técnica

**Destaques:**
- **Arquitetura Clean** com separação de responsabilidades
- **TypeScript** para type safety
- **Prisma ORM** para acesso type-safe ao banco
- **Result Monads** para programação funcional
- **Docker** para containerização
- **CI/CD ready** com testes automatizados

### 5.4 Status Final

**TAREFA COMPLETADA COM SUCESSO**

- **Backend:** Lógica completa do UNO implementada
- **API:** Todos os endpoints funcionais
- **Testes:** Swagger + Postman operacionais
- **Documentação:** Completa e profissional
- **Interface:** Não implementada (conforme definido)

---

## 6. ARQUIVOS DE DEMONSTRAÇÃO

### 6.1 Documentação Disponível

- `README.md` - Guia completo do projeto
- `UNO_GAME_API_DOCS.md` - Documentação detalhada da API
- `UNO_API_Postman_Collection.json` - Coleção completa
- `docs/POSTMAN_INSTRUCTIONS.md` - Instruções de uso
- `docs/MONADS_DOCUMENTATION.md` - Documentação técnica avançada

### 6.2 Scripts de Teste

- `teste_completo_endpoints.json` - Testes automatizados
- `test-tokenblacklist.js` - Teste de segurança
- Scripts npm configurados para desenvolvimento e produção

---

## 7. COMO EXECUTAR

### 7.1 Pré-requisitos

- Node.js 18+
- Docker e Docker Compose
- PostgreSQL (via Docker)

### 7.2 Instalação

```bash
# 1. Clonar repositório
git clone <repo-url>
cd uno-grupo3/api_uno

# 2. Instalar dependências
npm install

# 3. Subir banco PostgreSQL
docker-compose -f docker-compose.db.yml up -d

# 4. Configurar banco
npx prisma generate
npx prisma db push

# 5. Iniciar API
npm run dev
```

### 7.3 Acesso

- **API:** http://localhost:3000
- **Swagger:** http://localhost:3000/api-docs
- **Health Check:** http://localhost:3000/health

---

**Data de Conclusão:** Dezembro 2024  
**Desenvolvido por:** Grupo 3  
**Status:** COMPLETO E FUNCIONAL  
**Tecnologia:** Node.js + TypeScript + Express + PostgreSQL + Docker
