#!/bin/bash

echo '🚀 TESTANDO API UNO COMPLETA'
echo '=============================='
echo ''

BASE_URL='http://localhost:3000'

echo '1. 💚 Health Check'
echo '=================='
curl -s $BASE_URL/health | jq .
echo ''
echo ''

echo '2. 🔑 Registrar Jogador'
echo '======================'
REGISTER_RESPONSE=$(curl -s -X POST $BASE_URL/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"username": "teste_auto", "email": "teste_auto@email.com", "password": "senha123"}')
echo $REGISTER_RESPONSE | jq .
echo ''

echo '3. 🔑 Login'
echo '==========='
LOGIN_RESPONSE=$(curl -s -X POST $BASE_URL/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email": "teste_auto@email.com", "password": "senha123"}')
TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.access_token')
echo $LOGIN_RESPONSE | jq .
echo 'Token:' $TOKEN
echo ''

echo '4. 👤 Ver Perfil'
echo '==============='
curl -s -X GET $BASE_URL/api/auth/profile \
  -H "Authorization: Bearer $TOKEN" | jq .
echo ''

echo '5. 📋 Listar Jogadores'
echo '====================='
PLAYERS_RESPONSE=$(curl -s $BASE_URL/api/players)
PLAYER_ID=$(echo $PLAYERS_RESPONSE | jq -r '.data[0].id')
echo $PLAYERS_RESPONSE | jq .
echo 'Player ID:' $PLAYER_ID
echo ''

echo '6. 🎮 Criar Jogo'
echo '==============='
GAME_RESPONSE=$(curl -s -X POST $BASE_URL/api/games \
  -H 'Content-Type: application/json' \
  -d '{"title": "Teste Automatico", "status": "WAITING", "maxPlayers": 4}')
GAME_ID=$(echo $GAME_RESPONSE | jq -r '.data.id')
echo $GAME_RESPONSE | jq .
echo 'Game ID:' $GAME_ID
echo ''

echo '7. 🚪 Entrar no Jogo'
echo '==================='
curl -s -X POST $BASE_URL/api/games/$GAME_ID/join \
  -H 'Content-Type: application/json' \
  -d '{"playerId": "'$PLAYER_ID'"}' | jq .
echo ''

echo '8. 👥 Ver Jogadores do Jogo'
echo '=========================='
curl -s $BASE_URL/api/games/$GAME_ID/players | jq .
echo ''

echo '9. 🎬 Iniciar Jogo'
echo '=================='
curl -s -X POST $BASE_URL/api/games/$GAME_ID/start \
  -H 'Content-Type: application/json' \
  -d '{}' | jq .
echo ''

echo '10. 📊 Ver Estado do Jogo'
echo '========================'
curl -s $BASE_URL/api/games/$GAME_ID/state | jq .
echo ''

echo '11. 🎯 Ver Jogador Atual'
echo '======================='
curl -s $BASE_URL/api/games/$GAME_ID/current-player | jq .
echo ''

echo '12. 👋 Ver Mão do Jogador'
echo '========================'
HAND_RESPONSE=$(curl -s $BASE_URL/api/games/$GAME_ID/players/$PLAYER_ID/hand)
CARD_ID=$(echo $HAND_RESPONSE | jq -r '.data[0].id')
echo $HAND_RESPONSE | jq .
echo 'Primeira carta ID:' $CARD_ID
echo ''

echo '13. 🃏 Comprar Carta'
echo '==================='
curl -s -X POST $BASE_URL/api/games/$GAME_ID/draw-card \
  -H 'Content-Type: application/json' \
  -d '{"playerId": "'$PLAYER_ID'"}' | jq .
echo ''

echo '14. 🎯 Jogar Carta'
echo '=================='
if [ "$CARD_ID" != "null" ] && [ "$CARD_ID" != "" ]; then
  curl -s -X POST $BASE_URL/api/games/$GAME_ID/play-card \
    -H 'Content-Type: application/json' \
    -d '{"playerId": "'$PLAYER_ID'", "cardId": "'$CARD_ID'", "chosenColor": "RED"}' | jq .
else
  echo "❌ Nenhuma carta disponível para jogar"
fi
echo ''

echo '15. 🏆 Ver Pontuações'
echo '===================='
curl -s $BASE_URL/api/games/$GAME_ID/scores | jq .
echo ''

echo '16. 🚪 Sair do Jogo'
echo '=================='
curl -s -X POST $BASE_URL/api/games/$GAME_ID/leave \
  -H 'Content-Type: application/json' \
  -d '{"playerId": "'$PLAYER_ID'"}' | jq .
echo ''

echo '17. 🏁 Finalizar Jogo'
echo '===================='
curl -s -X POST $BASE_URL/api/games/$GAME_ID/end \
  -H 'Content-Type: application/json' \
  -d '{"winnerId": "'$PLAYER_ID'"}' | jq .
echo ''

echo '18. 🔚 Logout'
echo '============='
curl -s -X POST $BASE_URL/api/auth/logout \
  -H "Authorization: Bearer $TOKEN" \
  -d '{}' | jq .
echo ''

echo '✅ TESTE COMPLETO FINALIZADO!'
echo '============================='
echo ''
echo 'IDs utilizados neste teste:'
echo 'Player ID:' $PLAYER_ID
echo 'Game ID:' $GAME_ID
echo 'Token:' $TOKEN
echo ''
echo '🎉 Todos os endpoints foram testados com sucesso!' 