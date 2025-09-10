# 🎮 Exemplos Práticos da API do Jogo UNO

## 🚀 Como Usar a API

### 1. **Configuração Inicial**

Primeiro, certifique-se de que o projeto está rodando:

```bash
# Com Docker (recomendado)
docker-compose up -d

# Ou localmente
npm run dev
```

### 2. **Criar um Jogo**

```bash
# Criar um novo jogo
curl -X POST http://localhost:3000/api/games \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Jogo UNO - Mesa 1",
    "maxPlayers": 4
  }'
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "id": "game_123",
    "title": "Jogo UNO - Mesa 1",
    "status": "WAITING",
    "maxPlayers": 4
  },
  "message": "Jogo criado com sucesso"
}
```

### 3. **Iniciar o Jogo**

```bash
# Iniciar o jogo
curl -X POST http://localhost:3000/api/games/game_123/start
```

### 4. **Distribuir Cartas**

```bash
# Distribuir 7 cartas para cada jogador
curl -X POST http://localhost:3000/api/uno/game_123/deal-cards \
  -H "Content-Type: application/json" \
  -d '{
    "players": ["Player1", "Player2", "Player3"],
    "cardsPerPlayer": 7
  }'
```

**Resposta:**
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

### 5. **Ver Status do Jogo**

```bash
# Ver status atual
curl http://localhost:3000/api/uno/game_123/status
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "currentPlayer": "Player1",
    "topCard": "Green 7",
    "hands": {
      "Player1": ["Red 3", "Blue Skip", "Green 7", "Yellow Reverse", "Red 5", "Blue Draw Two", "Green 9"],
      "Player2": ["Yellow 1", "Red Skip", "Blue 4", "Green Reverse", "Yellow 8", "Red 2", "Blue 6"],
      "Player3": ["Green 5", "Wild Draw Four", "Red 1", "Blue 9", "Yellow 3", "Green Skip", "Red 7"]
    },
    "turnHistory": [
      {
        "player": "Player1",
        "action": "Dealt 7 cards to 3 players"
      }
    ]
  },
  "message": "Status do jogo obtido com sucesso"
}
```

### 6. **Jogar uma Carta**

```bash
# Player1 joga uma carta válida
curl -X PUT http://localhost:3000/api/uno/game_123/player-action \
  -H "Content-Type: application/json" \
  -d '{
    "player": "Player1",
    "action": "play-card",
    "card": "Green 7"
  }'
```

**Resposta:**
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

### 7. **Comprar Carta (quando não pode jogar)**

```bash
# Player2 não pode jogar, então compra uma carta
curl -X PUT http://localhost:3000/api/uno/game_123/player-action \
  -H "Content-Type: application/json" \
  -d '{
    "player": "Player2",
    "action": "draw-card"
  }'
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "message": "Player2 drew a card from the deck.",
    "cardDrawn": "Yellow Reverse",
    "turnEnded": true
  },
  "message": "Ação realizada e turno finalizado"
}
```

### 8. **Dizer UNO**

```bash
# Player1 tem apenas 1 carta, diz UNO
curl -X PATCH http://localhost:3000/api/uno/game_123/say-uno \
  -H "Content-Type: application/json" \
  -d '{
    "player": "Player1",
    "action": "Say UNO"
  }'
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "message": "Player1 said UNO successfully."
  },
  "message": "UNO dito com sucesso"
}
```

### 9. **Desafiar Jogador**

```bash
# Player2 desafia Player1 por não dizer UNO
curl -X POST http://localhost:3000/api/uno/game_123/challenge \
  -H "Content-Type: application/json" \
  -d '{
    "challenger": "Player2",
    "challengedPlayer": "Player1"
  }'
```

**Resposta (se Player1 esqueceu UNO):**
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

### 10. **Ver Cartas do Jogador**

```bash
# Player1 vê suas cartas
curl http://localhost:3000/api/uno/game_123/player/Player1/hand
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "player": "Player1",
    "hand": ["Red 3", "Blue Skip", "Yellow Reverse", "Red 5", "Blue Draw Two", "Green 9", "Yellow Reverse", "Red 2", "Blue 4"]
  },
  "message": "Mão do jogador obtida com sucesso"
}
```

### 11. **Ver Histórico do Jogo**

```bash
# Ver histórico completo
curl http://localhost:3000/api/uno/game_123/history
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "history": [
      {
        "player": "Player1",
        "action": "Dealt 7 cards to 3 players"
      },
      {
        "player": "Player1",
        "action": "Played Green 7"
      },
      {
        "player": "Player2",
        "action": "Drew a card"
      },
      {
        "player": "Player1",
        "action": "Said UNO"
      }
    ]
  },
  "message": "Histórico do jogo obtido com sucesso"
}
```

### 12. **Ver Pontuações**

```bash
# Ver pontuações atuais
curl http://localhost:3000/api/uno/game_123/scores
```

**Resposta:**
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

### 13. **Verificar Fim do Jogo**

```bash
# Verificar se o jogo terminou
curl http://localhost:3000/api/uno/game_123/check-end
```

**Resposta (jogo em andamento):**
```json
{
  "success": true,
  "data": {
    "status": "ongoing"
  },
  "message": "Jogo em andamento"
}
```

**Resposta (jogo finalizado):**
```json
{
  "success": true,
  "data": {
    "message": "Player1 has won the game!",
    "scores": {
      "Player1": 0,
      "Player2": 15,
      "Player3": 10
    }
  },
  "message": "Jogo finalizado"
}
```

---

## 🎯 **Fluxo Completo de um Jogo**

### **Passo a Passo:**

1. **Criar Jogo** → `POST /api/games`
2. **Iniciar Jogo** → `POST /api/games/:id/start`
3. **Distribuir Cartas** → `POST /api/uno/:id/deal-cards`
4. **Ver Status** → `GET /api/uno/:id/status`
5. **Jogar Carta** → `PUT /api/uno/:id/player-action`
6. **Dizer UNO (se aplicável)** → `PATCH /api/uno/:id/say-uno`
7. **Verificar Fim** → `GET /api/uno/:id/check-end`
8. **Repetir passos 5-7 até alguém ganhar**

---

## 🔧 **Scripts de Teste**

### **Script Bash para Testar Todas as Funcionalidades:**

```bash
#!/bin/bash

BASE_URL="http://localhost:3000/api"
GAME_ID=""

echo "🎮 Testando API do Jogo UNO"
echo "================================"

# 1. Criar jogo
echo "1. Criando jogo..."
RESPONSE=$(curl -s -X POST "$BASE_URL/games" \
  -H "Content-Type: application/json" \
  -d '{"title": "Teste UNO", "maxPlayers": 4}')

GAME_ID=$(echo $RESPONSE | grep -o '"id":"[^"]*"' | cut -d'"' -f4)
echo "✅ Jogo criado com ID: $GAME_ID"

# 2. Iniciar jogo
echo "2. Iniciando jogo..."
curl -s -X POST "$BASE_URL/games/$GAME_ID/start"
echo "✅ Jogo iniciado"

# 3. Distribuir cartas
echo "3. Distribuindo cartas..."
curl -s -X POST "$BASE_URL/uno/$GAME_ID/deal-cards" \
  -H "Content-Type: application/json" \
  -d '{"players": ["Player1", "Player2", "Player3"], "cardsPerPlayer": 7}'
echo "✅ Cartas distribuídas"

# 4. Ver status
echo "4. Verificando status..."
curl -s "$BASE_URL/uno/$GAME_ID/status" | jq '.'
echo "✅ Status obtido"

# 5. Jogar carta
echo "5. Jogando carta..."
curl -s -X PUT "$BASE_URL/uno/$GAME_ID/player-action" \
  -H "Content-Type: application/json" \
  -d '{"player": "Player1", "action": "play-card", "card": "Green 7"}'
echo "✅ Carta jogada"

# 6. Ver status atualizado
echo "6. Status após jogada..."
curl -s "$BASE_URL/uno/$GAME_ID/status" | jq '.'
echo "✅ Status atualizado"

echo "🎉 Teste concluído com sucesso!"
```

### **Script Python para Teste Automatizado:**

```python
import requests
import json
import time

BASE_URL = "http://localhost:3000/api"

def test_uno_api():
    print("🎮 Testando API do Jogo UNO")
    print("=" * 50)
    
    # 1. Criar jogo
    print("1. Criando jogo...")
    game_data = {"title": "Teste Python UNO", "maxPlayers": 4}
    response = requests.post(f"{BASE_URL}/games", json=game_data)
    game_id = response.json()["data"]["id"]
    print(f"✅ Jogo criado com ID: {game_id}")
    
    # 2. Iniciar jogo
    print("2. Iniciando jogo...")
    requests.post(f"{BASE_URL}/games/{game_id}/start")
    print("✅ Jogo iniciado")
    
    # 3. Distribuir cartas
    print("3. Distribuindo cartas...")
    deal_data = {
        "players": ["Player1", "Player2", "Player3"],
        "cardsPerPlayer": 7
    }
    response = requests.post(f"{BASE_URL}/uno/{game_id}/deal-cards", json=deal_data)
    print("✅ Cartas distribuídas")
    
    # 4. Ver status
    print("4. Verificando status...")
    response = requests.get(f"{BASE_URL}/uno/{game_id}/status")
    status = response.json()["data"]
    print(f"✅ Jogador atual: {status['currentPlayer']}")
    print(f"✅ Carta do topo: {status['topCard']}")
    
    # 5. Jogar carta
    print("5. Jogando carta...")
    play_data = {
        "player": "Player1",
        "action": "play-card",
        "card": "Green 7"
    }
    response = requests.put(f"{BASE_URL}/uno/{game_id}/player-action", json=play_data)
    print("✅ Carta jogada")
    
    # 6. Ver histórico
    print("6. Verificando histórico...")
    response = requests.get(f"{BASE_URL}/uno/{game_id}/history")
    history = response.json()["data"]["history"]
    print(f"✅ {len(history)} movimentos registrados")
    
    print("🎉 Teste concluído com sucesso!")

if __name__ == "__main__":
    test_uno_api()
```

---

## 🚨 **Tratamento de Erros**

### **Erros Comuns e Soluções:**

1. **"Game not found"** → Verifique se o ID do jogo está correto
2. **"Not your turn"** → Aguarde sua vez de jogar
3. **"Invalid card"** → Jogue uma carta que combine com a do topo
4. **"Game is not active"** → Inicie o jogo antes de distribuir cartas

---

## 📱 **Integração com Frontend**

### **Exemplo de Cliente JavaScript:**

```javascript
class UnoGameClient {
    constructor(baseUrl, gameId) {
        this.baseUrl = baseUrl;
        this.gameId = gameId;
    }
    
    async dealCards(players, cardsPerPlayer) {
        const response = await fetch(`${this.baseUrl}/uno/${this.gameId}/deal-cards`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ players, cardsPerPlayer })
        });
        return response.json();
    }
    
    async playCard(player, card) {
        const response = await fetch(`${this.baseUrl}/uno/${this.gameId}/player-action`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ player, action: 'play-card', card })
        });
        return response.json();
    }
    
    async getGameStatus() {
        const response = await fetch(`${this.baseUrl}/uno/${this.gameId}/status`);
        return response.json();
    }
    
    async sayUno(player) {
        const response = await fetch(`${this.baseUrl}/uno/${this.gameId}/say-uno`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ player, action: 'Say UNO' })
        });
        return response.json();
    }
}

// Uso
const client = new UnoGameClient('http://localhost:3000/api', 'game_123');

// Distribuir cartas
client.dealCards(['Player1', 'Player2', 'Player3'], 7)
    .then(result => console.log('Cartas distribuídas:', result))
    .catch(error => console.error('Erro:', error));

// Jogar carta
client.playCard('Player1', 'Green 7')
    .then(result => console.log('Carta jogada:', result))
    .catch(error => console.error('Erro:', error));
```

---

## 🎯 **Próximos Passos**

1. **Teste todas as funcionalidades** usando os exemplos acima
2. **Implemente um frontend** para visualizar o jogo
3. **Adicione autenticação** para jogadores reais
4. **Implemente WebSockets** para atualizações em tempo real
5. **Adicione mais regras** como cartas especiais (+2, +4, Skip, Reverse)

---

*🎮 Divirta-se jogando UNO com sua nova API!*
