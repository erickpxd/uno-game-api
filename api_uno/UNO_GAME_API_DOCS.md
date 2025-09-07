# 🎮 API do Jogo UNO - Documentação Completa

## 📋 Visão Geral

Esta API implementa todas as regras oficiais do jogo UNO, incluindo distribuição de cartas, validação de jogadas, sistema de turnos, desafios e muito mais.

## 🚀 Base URL

```
http://localhost:3000/api/uno
```

## 📚 Endpoints

### 1. 🃏 Distribuir Cartas aos Jogadores

**POST** `/api/uno/:gameId/deal-cards`

Distribui um número específico de cartas para cada jogador usando recursão.

**Request Body:**
```json
{
  "players": ["Player1", "Player2", "Player3"],
  "cardsPerPlayer": 7
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "Cards dealt successfully.",
    "players": {
      "Player1": ["Red 3", "Blue Skip", "Green 7", "Yellow Reverse", "Red 5", "Blue Draw Two", "Green 9"],
      "Player2": ["Yellow 1", "Red Skip", "Blue 4", "Green Reverse", "Yellow 8", "Red 2", "Blue 6"],
      "Player3": ["Green 5", "Wild Draw Four", "Red 1", "Blue 9", "Yellow 3", "Green Skip", "Red 7"]
    }
  },
  "message": "Cartas distribuídas com sucesso"
}
```

---

### 2. 🎯 Jogar uma Carta

**PUT** `/api/uno/:gameId/play-card`

Valida e executa uma jogada de carta seguindo as regras do UNO.

**Request Body:**
```json
{
  "player": "Player1",
  "cardPlayed": "Green 7"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "Card played successfully.",
    "nextPlayer": "Player2"
  },
  "message": "Carta jogada com sucesso"
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "data": null,
  "message": "Invalid card. Please play a card that matches the top card on the discard pile.",
  "errors": ["Invalid card. Please play a card that matches the top card on the discard pile."]
}
```

---

### 3. 📥 Comprar Carta

**POST** `/api/uno/:gameId/draw-card`

Permite que um jogador compre uma carta quando não pode jogar.

**Request Body:**
```json
{
  "player": "Player1"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "Player1 drew a card from the deck.",
    "cardDrawn": "Green Reverse"
  },
  "message": "Carta comprada com sucesso"
}
```

---

### 4. 🗣️ Dizer UNO

**PATCH** `/api/uno/:gameId/say-uno`

Registra quando um jogador diz "UNO" ao ter apenas uma carta.

**Request Body:**
```json
{
  "player": "Player1",
  "action": "Say UNO"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "Player1 said UNO successfully."
  },
  "message": "UNO dito com sucesso"
}
```

---

### 5. ⚔️ Desafiar Jogador

**POST** `/api/uno/:gameId/challenge`

Permite desafiar um jogador que não disse "UNO" ao ter apenas uma carta.

**Request Body:**
```json
{
  "challenger": "Player2",
  "challengedPlayer": "Player1"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "Challenge successful. Player1 forgot to say UNO and draws 2 cards.",
    "nextPlayer": "Player3"
  },
  "message": "Desafio realizado com sucesso"
}
```

**Response (400 Bad Request):**
```json
{
  "success": false,
  "data": null,
  "message": "Challenge failed. Player1 said UNO on time.",
  "errors": ["Challenge failed. Player1 said UNO on time."]
}
```

---

### 6. 🔄 Finalizar Turno

**PUT** `/api/uno/:gameId/end-turn`

Finaliza o turno de um jogador e passa para o próximo.

**Request Body:**
```json
{
  "player": "Player1"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "Player1's turn ended. Next player: Player2"
  },
  "message": "Turno finalizado com sucesso"
}
```

---

### 7. 🏁 Verificar Fim do Jogo

**GET** `/api/uno/:gameId/check-end`

Verifica se o jogo terminou e retorna o vencedor com pontuações.

**Response (200 OK) - Jogo Finalizado:**
```json
{
  "success": true,
  "data": {
    "message": "Player2 has won the game!",
    "scores": {
      "Player1": 15,
      "Player2": 0,
      "Player3": 10
    }
  },
  "message": "Jogo finalizado"
}
```

**Response (200 OK) - Jogo em Andamento:**
```json
{
  "success": true,
  "data": {
    "status": "ongoing"
  },
  "message": "Jogo em andamento"
}
```

---

### 8. 📊 Status do Jogo

**GET** `/api/uno/:gameId/status`

Retorna o status completo atual do jogo.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "currentPlayer": "Player1",
    "topCard": "Green 7",
    "hands": {
      "Player1": ["Red 3", "Blue Skip", "Green 7", "Yellow Reverse"],
      "Player2": ["Yellow 1", "Red Skip", "Blue 4", "Green Reverse"],
      "Player3": ["Green 5", "Wild Draw Four", "Red 1", "Blue 9"]
    },
    "turnHistory": [
      {
        "player": "Player1",
        "action": "Played Green 7"
      },
      {
        "player": "Player2",
        "action": "Drew a card"
      }
    ]
  },
  "message": "Status do jogo obtido com sucesso"
}
```

---

### 9. 👁️ Ver Cartas do Jogador

**GET** `/api/uno/:gameId/player/:playerId/hand`

Permite que um jogador veja suas próprias cartas.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "player": "Player1",
    "hand": ["Red 3", "Blue Skip", "Green 7", "Yellow Reverse"]
  },
  "message": "Mão do jogador obtida com sucesso"
}
```

---

### 10. 📜 Histórico do Jogo

**GET** `/api/uno/:gameId/history`

Retorna o histórico completo de movimentos do jogo.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "history": [
      {
        "player": "Player1",
        "action": "Played Red 3"
      },
      {
        "player": "Player2",
        "action": "Drew a card"
      },
      {
        "player": "Player3",
        "action": "Skipped turn"
      }
    ]
  },
  "message": "Histórico do jogo obtido com sucesso"
}
```

---

### 11. 🏆 Pontuações Atuais

**GET** `/api/uno/:gameId/scores`

Retorna as pontuações atuais de todos os jogadores.

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "scores": {
      "Player1": 15,
      "Player2": 5,
      "Player3": 10
    }
  },
  "message": "Pontuações obtidas com sucesso"
}
```

---

### 12. 🎮 Ação Combinada (Recomendado)

**PUT** `/api/uno/:gameId/player-action`

Endpoint combinado que executa uma ação e finaliza o turno automaticamente.

**Request Body - Jogar Carta:**
```json
{
  "player": "Player1",
  "action": "play-card",
  "card": "Blue 5"
}
```

**Request Body - Comprar Carta:**
```json
{
  "player": "Player2",
  "action": "draw-card"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "message": "Card played successfully.",
    "nextPlayer": "Player2",
    "turnEnded": true
  },
  "message": "Ação realizada e turno finalizado"
}
```

---

## 🔧 Funcionalidades Implementadas

### ✅ **Distribuição de Cartas**
- Geração automática do baralho UNO completo
- Distribuição recursiva igual entre jogadores
- Embaralhamento automático das cartas

### ✅ **Validação de Jogadas**
- Verificação de cor e valor das cartas
- Suporte a cartas coringas (WILD)
- Validação de turno do jogador

### ✅ **Sistema de Turnos**
- Controle automático de turnos
- Finalização automática após ações
- Gerenciamento de direção do jogo

### ✅ **Regra do UNO**
- Monitoramento de cartas na mão
- Sistema de desafios entre jogadores
- Penalidades por não dizer "UNO"

### ✅ **Compra de Cartas**
- Compra automática quando não pode jogar
- Compra de múltiplas cartas por penalidades
- Integração com sistema de turnos

### ✅ **Histórico e Status**
- Rastreamento completo de movimentos
- Status em tempo real do jogo
- Histórico de ações por turno

### ✅ **Sistema de Pontuação**
- Cálculo automático de pontuações
- Pontuações em tempo real
- Pontuações finais ao terminar o jogo

---

## 🎯 Exemplos de Uso

### Fluxo Básico de um Turno:

1. **Verificar Status:** `GET /api/uno/:gameId/status`
2. **Jogar Carta:** `PUT /api/uno/:gameId/player-action` (com `action: "play-card"`)
3. **Dizer UNO (se aplicável):** `PATCH /api/uno/:gameId/say-uno`
4. **Verificar Fim:** `GET /api/uno/:gameId/check-end`

### Fluxo Alternativo (não pode jogar):

1. **Comprar Carta:** `PUT /api/uno/:gameId/player-action` (com `action: "draw-card"`)
2. **Verificar se pode jogar a carta comprada**
3. **Finalizar turno automaticamente**

---

## 🚨 Códigos de Status HTTP

- **200 OK:** Operação realizada com sucesso
- **400 Bad Request:** Dados inválidos ou regra violada
- **404 Not Found:** Jogo ou jogador não encontrado
- **500 Internal Server Error:** Erro interno do servidor

---

## 🔒 Segurança e Validações

- Validação de turno do jogador
- Verificação de existência do jogo
- Validação de dados de entrada
- Tratamento de erros robusto
- Logs de todas as ações

---

## 📝 Notas de Implementação

- **Recursão:** Usada na distribuição de cartas para garantir distribuição igual
- **Validação Funcional:** Implementada com Result Monad para tratamento elegante de erros
- **Transações:** Todas as operações são atômicas
- **Performance:** Otimizado para jogos em tempo real
- **Escalabilidade:** Preparado para múltiplos jogos simultâneos

---

## 🎮 Como Jogar

1. **Iniciar Jogo:** Use as rotas de Game para criar e iniciar um jogo
2. **Distribuir Cartas:** Use `/deal-cards` para começar
3. **Jogar:** Use `/player-action` para jogar cartas ou comprar
4. **Dizer UNO:** Sempre que tiver apenas 1 carta
5. **Desafiar:** Se alguém esquecer de dizer UNO
6. **Monitorar:** Use `/status` para acompanhar o jogo
7. **Finalizar:** O jogo termina automaticamente quando alguém fica sem cartas

---

## 🔗 Integração com Sistema Existente

Esta API se integra perfeitamente com:
- Sistema de autenticação existente
- Controle de jogos existente
- Sistema de pontuações existente
- Middleware de validação existente
- Sistema de logs existente

---

*Desenvolvido com ❤️ usando TypeScript, Express, Prisma e Docker*
