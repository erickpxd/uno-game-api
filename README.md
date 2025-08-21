# 🎴 UNO API - Jogo de Cartas

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5.x-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15%2B-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![Jest](https://img.shields.io/badge/Tests-Jest-99425B?logo=jest&logoColor=white)](https://jestjs.io/)
[![ESLint](https://img.shields.io/badge/Lint-ESLint-4B32C3?logo=eslint&logoColor=white)](https://eslint.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

API RESTful para o jogo UNO desenvolvida com Node.js, TypeScript, Express, Prisma e PostgreSQL.

> Documentação detalhada:
> - Guia Postman: [`docs/POSTMAN_INSTRUCTIONS.md`](docs/POSTMAN_INSTRUCTIONS.md)
> - Monads/Validação funcional: [`docs/MONADS_DOCUMENTATION.md`](docs/MONADS_DOCUMENTATION.md)

## 📋 Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Tecnologias](#tecnologias)
- [Pré-requisitos](#pré-requisitos)
- [Instalação e Configuração](#instalação-e-configuração)
- [Como Rodar](#como-rodar)
- [Endpoints da API](#endpoints-da-api)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Testes](#testes)

## 🎯 Sobre o Projeto

Esta API implementa a lógica completa do jogo UNO, incluindo:

- ✅ Sistema de autenticação com JWT
- ✅ Gerenciamento de jogadores
- ✅ Criação e controle de partidas
- ✅ Sistema de cartas e regras do UNO
- ✅ Controle de pontuação
- ✅ Validação de jogadas
- ✅ Estados de jogo em tempo real

## 🚀 Tecnologias

- **Node.js** v18+ - Runtime JavaScript
- **TypeScript** - Linguagem com tipagem estática
- **Express.js** - Framework web
- **Prisma** - ORM para banco de dados
- **PostgreSQL** - Banco de dados relacional
- **JWT** - Autenticação
- **Jest** - Framework de testes
- **Docker** - Containerização
- **ESLint** - Linter de código

## 📋 Pré-requisitos

Antes de começar, você precisa ter instalado:

- [Node.js](https://nodejs.org/) v18 ou superior
- [Docker](https://www.docker.com/) e Docker Compose
- [Git](https://git-scm.com/)

## 🔧 Instalação e Configuração

### 1. Clone o repositório
```bash
git clone <url-do-repositorio>
cd uno-grupo3/api_uno
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configure as variáveis de ambiente
```bash
# Crie o arquivo .env em uno-grupo3/api_uno
DATABASE_URL="postgresql://postgres:password123@localhost:5432/uno_game"
JWT_SECRET="uno_jwt_secret_key_2024"
PORT=3000
NODE_ENV=development
```

## 🏃‍♂️ Como Rodar

### Opção 1: Desenvolvimento (Recomendado)

**1. Inicie o banco PostgreSQL com Docker:**
```bash
sudo docker compose -f docker-compose.db.yml up -d
```

**2. Configure o banco de dados:**
```bash
# Gerar Prisma Client
npx prisma generate

# Sincronizar schema com o banco
npx prisma db push
```

**3. Inicie a aplicação em modo desenvolvimento:**
```bash
npm run dev
```

A API estará disponível em: `http://localhost:3000`

### Opção 2: Docker Completo

```bash
# Rode tudo com Docker
sudo docker compose up --build
```

### Opção 3: Produção

```bash
# Build da aplicação
npm run build

# Inicie em modo produção
npm start
```

## 📡 Endpoints da API

### Base URL: `http://localhost:3000`

### 🏠 Geral
```
GET  /           # Informações da API
GET  /health     # Health check
```

### 🔐 Autenticação
```
POST /api/auth/register    # Registrar usuário
POST /api/auth/login       # Login
POST /api/auth/refresh     # Refresh token
```

### 👤 Jogadores
```
GET    /api/players        # Listar jogadores
GET    /api/players/:id    # Buscar jogador por ID
PUT    /api/players/:id    # Atualizar jogador
DELETE /api/players/:id    # Deletar jogador
```

### 🎮 Jogos
```
GET    /api/games          # Listar jogos
POST   /api/games          # Criar novo jogo
GET    /api/games/:id      # Buscar jogo por ID
PUT    /api/games/:id      # Atualizar jogo
DELETE /api/games/:id      # Deletar jogo
POST   /api/games/:id/join # Entrar em um jogo
```

### 🃏 Cartas
```
GET    /api/cards          # Listar cartas
POST   /api/cards/play     # Jogar uma carta
POST   /api/cards/draw     # Comprar carta
```

### 🏆 Pontuações
```
GET    /api/scores         # Listar pontuações
GET    /api/scores/:gameId # Pontuações de um jogo
```

### 📝 Exemplo de Requisição

**Registrar um jogador:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João",
    "age": 25,
    "email": "joao@email.com",
    "username": "joao123",
    "password": "senha123"
  }'
```

## 📁 Estrutura do Projeto

```
uno-grupo3/
├── api_uno/
│   ├── src/
│   │   ├── controllers/     # Controladores da API
│   │   ├── services/        # Lógica de negócio
│   │   ├── repositories/    # Acesso aos dados
│   │   ├── routes/          # Definição das rotas
│   │   ├── middleware/      # Middlewares (auth, validação, etc)
│   │   ├── types/           # Definições de tipos TypeScript
│   │   ├── utils/           # Utilitários
│   │   ├── config/          # Configurações
│   │   ├── database/        # Cliente do banco
│   │   └── tests/           # Testes unitários e integração
│   ├── prisma/
│   │   ├── schema.prisma    # Schema do banco de dados
│   │   └── migrations/      # Migrações do banco
│   ├── docker-compose.yml   # Docker completo
│   ├── docker-compose.db.yml # Só PostgreSQL
│   ├── dockerfile           # Imagem Docker da aplicação
│   └── package.json         # Dependências e scripts
└── README.md                # Este arquivo
```

## 🧪 Testes

```bash
# Executar todos os testes
npm test

# Testes em modo watch
npm run test:watch

# Cobertura de testes
npm run test:coverage
```

## 🛠️ Scripts Disponíveis

```bash
npm run dev          # Desenvolvimento com hot-reload
npm run build        # Build para produção
npm start            # Rodar versão de produção
npm test             # Executar testes
npm run lint         # Verificar código com ESLint
npm run lint:fix     # Corrigir problemas do ESLint
npm run db:generate  # Gerar Prisma Client
npm run db:push      # Sincronizar schema
npm run db:studio    # Abrir Prisma Studio
npm run db:migrate   # Executar migrações
npm run db:reset     # Resetar banco de dados
```

## 🐳 Comandos Docker

```bash
# Rodar só o banco PostgreSQL
sudo docker compose -f docker-compose.db.yml up -d

# Parar o banco
sudo docker compose -f docker-compose.db.yml down

# Rodar aplicação completa
sudo docker compose up --build

# Ver logs
sudo docker logs uno_postgres_dev

# Acessar container do banco
sudo docker exec -it uno_postgres_dev psql -U postgres -d uno_game
```

## 🔍 Ferramentas de Desenvolvimento

### Prisma Studio
Interface gráfica para visualizar e editar dados do banco:
```bash
npx prisma studio
```
Acesse: `http://localhost:5555`

### Logs da Aplicação
A aplicação possui logs estruturados com informações sobre:
- Requisições HTTP
- Conexões com banco
- Erros e exceções
- Performance

## 🏗️ Arquitetura

O projeto segue uma arquitetura em camadas:

1. **Routes** - Definição das rotas HTTP
2. **Controllers** - Recebem requisições e chamam services
3. **Services** - Contêm a lógica de negócio
4. **Repositories** - Acesso aos dados via Prisma
5. **Database** - PostgreSQL com Prisma ORM

## 🎮 Regras do Jogo UNO

A API implementa todas as regras oficiais do UNO:
- Cartas numéricas (0-9) em 4 cores
- Cartas especiais: Pular, Inverter, +2
- Cartas coringas: Coringa, Coringa +4
- Validação de jogadas
- Controle de direção do jogo
- Sistema de pontuação


## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 👥 Autores

- **Grupo 3** - *Desenvolvimento inicial*


## 📞 Suporte

Se você encontrar algum problema ou tiver dúvidas:

1. Verifique se todos os pré-requisitos estão instalados
2. Confirme se o banco PostgreSQL está rodando
3. Verifique os logs da aplicação
4. Consulte a documentação da API

---
