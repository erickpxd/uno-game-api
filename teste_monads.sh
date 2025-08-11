#!/bin/bash

echo "=========================================="
echo "🚀 TESTANDO RESULT MONADS EM FUNCIONAMENTO"
echo "=========================================="

BASE_URL="http://localhost:3000"

echo ""
echo "1️⃣  TESTANDO PIPELINE FUNCIONAL (SUCESSO)"
echo "Rota: POST /players/monad"
curl -X POST ${BASE_URL}/players/monad \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João Silva", 
    "age": 25, 
    "email": "joao@example.com"
  }' | jq .

echo ""
echo "2️⃣  TESTANDO PIPELINE FUNCIONAL (FALHA)"
echo "Rota: POST /players/monad"
curl -X POST ${BASE_URL}/players/monad \
  -H "Content-Type: application/json" \
  -d '{
    "name": "", 
    "age": -5, 
    "email": "email-inválido"
  }' | jq .

echo ""
echo "3️⃣  TESTANDO ACÚMULO DE ERROS"
echo "Rota: POST /players/errors"
curl -X POST ${BASE_URL}/players/errors \
  -H "Content-Type: application/json" \
  -d '{
    "name": "", 
    "age": 150, 
    "email": "sem-arroba"
  }' | jq .

echo ""
echo "4️⃣  TESTANDO TRANSFORMAÇÃO COM MONADS"
echo "Rota: POST /players/transform"
curl -X POST ${BASE_URL}/players/transform \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Maria Santos", 
    "age": 30, 
    "email": "MARIA@EXAMPLE.COM"
  }' | jq .

echo ""
echo "5️⃣  COMPARANDO COM MÉTODO ORIGINAL"
echo "Rota: POST /players (método original)"
curl -X POST ${BASE_URL}/players \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Pedro Lima", 
    "age": 28, 
    "email": "pedro@example.com"
  }' | jq .

echo ""
echo "=========================================="
echo "✅ TESTES DE RESULT MONAD CONCLUÍDOS!"
echo "==========================================" 