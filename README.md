# UNO API - Grupo 3

## 🎯 Descrição do Projeto

API REST para o jogo UNO desenvolvida com TypeScript, Express.js e Docker. Este projeto demonstra a aplicação prática de conceitos de programação funcional, especificamente **Monads (Result Monad)**, para validação de dados e transformações funcionais.

## 🚀 Funcionalidades

- **Gestão de Jogadores**: CRUD completo com validação funcional
- **Gestão de Jogos**: Criação e gerenciamento de partidas
- **Gestão de Cartas**: Sistema de cartas do UNO
- **Sistema de Pontuação**: Controle de scores dos jogadores
- **Validação Funcional**: Implementação de Result Monads para validação robusta
- **Transformações de Dados**: Pipeline funcional para processamento de dados

## 🏗️ Arquitetura

```
api_uno/
├── src/
│   ├── controllers/     # Controladores da API
│   ├── services/        # Lógica de negócio
│   ├── utils/           # Utilitários (incluindo Result Monad)
│   ├── types/           # Definições de tipos TypeScript
│   └── routes/          # Definição de rotas
├── Dockerfile           # Configuração Docker
└── package.json         # Dependências do projeto
```

## 🎭 Implementação de Monads

### Result Monad

O projeto implementa um **Result Monad** completo que encapsula operações que podem falhar ou ter sucesso:

```typescript
export abstract class Result<T, E = string> {
  abstract isSuccess(): boolean;
  abstract isFailure(): boolean;
  abstract map<U>(fn: (value: T) => U): Result<U, E>;
  abstract flatMap<U>(fn: (value: T) => Result<U, E>): Result<U, E>;
  abstract fold<U>(onSuccess: (value: T) => U, onFailure: (error: E) => U): U;
}
```

### Casos de Uso Implementados

1. **Pipeline Funcional (Fail-Fast)**: Validação sequencial que para na primeira falha
2. **Acumulação de Erros**: Coleta todos os erros de validação
3. **Transformações Avançadas**: Pipeline de transformação de dados com validação

### Endpoints de Demonstração

- `POST /api/players/monad` - Pipeline funcional com Result Monad
- `POST /api/players/errors` - Acumulação de erros de validação
- `POST /api/players/transform` - Transformações avançadas de dados

## 🛠️ Tecnologias

- **Backend**: TypeScript, Node.js, Express.js
- **Containerização**: Docker
- **Validação**: Result Monad (implementação própria)
- **Testes**: Jest (configurado)
- **Arquitetura**: Programação Funcional, Monads

## 📦 Instalação e Execução

### Pré-requisitos

- Docker
- Node.js (versão 16+)
- npm ou yarn

### Passos para Execução

1. **Clone o repositório**
```bash
git clone <repository-url>
cd uno-grupo3
```

2. **Instale as dependências**
```bash
cd api_uno
npm install
```

3. **Execute o projeto**
```bash
# Desenvolvimento
npm run dev

# Produção
npm run build
npm start
```

4. **Teste os Monads**
```bash
# No diretório raiz do projeto
chmod +x teste_monads.sh
./teste_monads.sh
```

## 🧪 Testando os Monads

### Script de Teste Automatizado

O arquivo `teste_monads.sh` demonstra todas as funcionalidades dos Monads:

```bash
#!/bin/bash
BASE_URL="http://localhost:3000/api"

echo "🎯 TESTANDO IMPLEMENTAÇÃO DE MONADS NO PROJETO UNO"
echo "=================================================="

# Teste 1: Pipeline Funcional (Fail-Fast)
echo "TESTE 1 - PIPELINE FUNCIONAL (FAIL-FAST):"
curl -X POST $BASE_URL/players/monad \
  -H "Content-Type: application/json" \
  -d '{"name": "João Silva", "age": 25, "email": "joao@example.com"}' | jq .

# Teste 2: Acumulação de Erros
echo -e "\n\nTESTE 2 - ACUMULAÇÃO DE ERROS:"
curl -X POST $BASE_URL/players/errors \
  -H "Content-Type: application/json" \
  -d '{"name": "", "age": -5, "email": "email-invalido"}' | jq .

# Teste 3: Transformações Avançadas
echo -e "\n\nTESTE 3 - TRANSFORMAÇÕES AVANÇADAS:"
curl -X POST $BASE_URL/players/transform \
  -H "Content-Type: application/json" \
  -d '{"name": "Maria Santos", "age": 30, "email": "MARIA@EXAMPLE.COM"}' | jq .
```

### Exemplos de Uso

#### Validação com Pipeline Funcional
```typescript
const result = validatePlayerPipeline({
  name: "João Silva",
  age: 25,
  email: "joao@example.com"
});

if (result.isSuccess()) {
  const player = result.fold(data => data, error => null);
  // Processa jogador válido
} else {
  const error = result.getError();
  // Trata erro de validação
}
```

#### Acumulação de Erros
```typescript
const validation = validatePlayerWithErrors({
  name: "",
  age: -5,
  email: "email-invalido"
});

if (!validation.isValid) {
  console.log("Erros encontrados:", validation.errors);
  // ["Nome é obrigatório", "Idade deve ser positiva", "Email inválido"]
}
```

## 📚 Documentação Técnica

### Result Monad

- **`Success<T, E>`**: Representa uma operação bem-sucedida
- **`Failure<T, E>`**: Representa uma operação que falhou
- **`map<U>()`**: Transforma o valor sem alterar o contexto
- **`flatMap<U>()`**: Encadeia operações que podem falhar
- **`fold<U>()`**: Trata ambos os casos (sucesso/falha) de forma declarativa

### Utilitários

- **`attempt<T>()`**: Envolve operações que podem lançar exceções
- **`combine<T>()`**: Combina múltiplos Results (fail-fast)
- **`validate<T>()`**: Combina múltiplos Results (acumula erros)

## 🎯 Benefícios dos Monads

1. **Composabilidade**: Encadeamento natural de operações
2. **Tratamento de Erros**: Gerenciamento explícito de falhas
3. **Legibilidade**: Código mais expressivo e funcional
4. **Manutenibilidade**: Lógica de validação centralizada
5. **Testabilidade**: Operações isoladas e testáveis

## 🔄 Comparação: Imperativo vs Funcional

### Estilo Imperativo (Antes)
```typescript
function validatePlayer(data: any) {
  const errors = [];
  
  if (!data.name) errors.push("Nome é obrigatório");
  if (data.age < 0) errors.push("Idade deve ser positiva");
  if (!isValidEmail(data.email)) errors.push("Email inválido");
  
  return {
    isValid: errors.length === 0,
    errors,
    data: errors.length === 0 ? data : null
  };
}
```

### Estilo Funcional com Monads (Depois)
```typescript
const validatePlayerPipeline = (data: any): Result<Player, string> => {
  return validatePlayerName(data.name)
    .flatMap(name =>
      validatePlayerAge(data.age)
        .flatMap(age =>
          validatePlayerEmail(data.email)
            .map(email => ({ name, age, email }))
        )
    );
};
```

## 🚧 Status do Projeto

- ✅ **Result Monad**: Implementado e funcional
- ✅ **Validação Funcional**: Integrada aos controladores
- ✅ **Endpoints de Teste**: Funcionando e documentados
- ✅ **Documentação**: Completa e atualizada
- 🔄 **Testes Automatizados**: Em desenvolvimento
- 🔄 **Integração com Banco**: Para demonstração dos Monads

## 👥 Contribuição

Este projeto foi desenvolvido como atividade acadêmica para demonstrar a aplicação prática de conceitos de programação funcional (Monads) em um projeto real.

## 📄 Licença

Projeto acadêmico - Universidade Jala

---

**🎉 Monads implementados com sucesso! O projeto demonstra a aplicação prática de programação funcional em uma API REST real.**
