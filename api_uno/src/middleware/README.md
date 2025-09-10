# Middleware de Cache para API UNO

## 📚 Visão Geral

Este middleware de cache implementa uma estratégia de **lista branca** para otimizar o desempenho da API UNO. Em vez de bloquear endpoints específicos (lista negra), ele permite cache apenas nos endpoints que você especificar explicitamente.

## 🏗️ Arquitetura

### Componentes Principais

1. **`MemoizationMiddleware`** - Middleware principal que gerencia o cache
2. **`CacheManager`** - Gerencia o armazenamento com política LRU (Least Recently Used)
3. **`CacheKeyGenerator`** - Gera chaves únicas para cada requisição
4. **`CacheValidator`** - Valida se uma requisição deve ser cacheada
5. **`MemoizationConfigBuilder`** - Facilita a criação de configurações
6. **`UNOCacheConfig`** - Configurações pré-definidas para endpoints UNO

### Fluxo de Funcionamento

```
Requisição → CacheValidator → Cache Hit? → Sim → Retorna Cache
                ↓
            Não → Processa → Intercepta Resposta → Armazena no Cache
```

## ⚙️ Configuração

### Configuração Básica

```typescript
import { MemoizationConfigBuilder } from './utils/memoization-config-builder';

const config = new MemoizationConfigBuilder()
  .setMaxSize(100)           // Máximo de itens no cache
  .setTTL(300000)            // Tempo de vida em ms (5 min)
  .includePaths(['/api/*'])  // Caminhos permitidos
  .includeMethods(['GET'])   // Métodos HTTP permitidos
  .enableLogging(true)       // Logs de cache
  .setCleanupInterval(60000) // Intervalo de limpeza (1 min)
  .build();
```

### Configurações Pré-definidas para UNO

```typescript
import { UNOCacheConfig } from './middleware/uno-cache-config';

// Cache para cartas (dados estáticos)
const cardsCache = new MemoizationMiddleware(UNOCacheConfig.getCardsConfig());

// Cache para jogadores (dados semi-estáticos)
const playersCache = new MemoizationMiddleware(UNOCacheConfig.getPlayersConfig());

// Cache para jogos ativos (dados que mudam frequentemente)
const gamesCache = new MemoizationMiddleware(UNOCacheConfig.getActiveGamesConfig());
```

## 🚀 Como Usar

### 1. Aplicar em Rotas Específicas

```typescript
import { Router } from 'express';
import { MemoizationMiddleware } from './middleware/memoization';
import { UNOCacheConfig } from './middleware/uno-cache-config';

const router = Router();

// Middleware de cache para cartas
const cardsCache = new MemoizationMiddleware(UNOCacheConfig.getCardsConfig());
router.use('/cards', cardsCache.middleware);

// Rota que será cacheada automaticamente
router.get('/cards', (req, res) => {
  res.json({
    cards: [
      { id: 1, name: 'Azul 0', color: 'blue', value: 0 },
      { id: 2, name: 'Azul 1', color: 'blue', value: 1 }
    ]
  });
});
```

### 2. Aplicar em Toda a API

```typescript
import { MemoizationMiddleware } from './middleware/memoization';
import { UNOCacheConfig } from './middleware/uno-cache-config';

// Cache padrão para todas as rotas /api
const defaultCache = new MemoizationMiddleware(UNOCacheConfig.getDefaultConfig());
app.use('/api', defaultCache.middleware);
```

### 3. Configuração Automática

```typescript
import { setupCacheMiddleware } from './middleware/memoization-example';

// Configura automaticamente todos os middlewares de cache
setupCacheMiddleware(app);
```

## 📊 Monitoramento e Estatísticas

### Rotas Administrativas

O middleware inclui rotas para monitorar e gerenciar o cache:

```typescript
import cacheAdminRoutes from './routes/cache-admin-routes';

// Rotas administrativas do cache
app.use('/api/cache-admin', cacheAdminRoutes);
```

### Endpoints Disponíveis

- `GET /api/cache-admin/stats` - Estatísticas de todos os caches
- `GET /api/cache-admin/stats/:cacheName` - Estatísticas de um cache específico
- `DELETE /api/cache-admin/clear/:cacheName` - Limpar um cache específico
- `DELETE /api/cache-admin/clear` - Limpar todos os caches
- `GET /api/cache-admin/info` - Informações sobre os caches configurados

### Exemplo de Resposta de Estatísticas

```json
{
  "success": true,
  "data": {
    "timestamp": "2024-01-15T10:30:00.000Z",
    "caches": {
      "cards": {
        "hits": 45,
        "misses": 12,
        "size": 50,
        "maxSize": 200,
        "hitRate": 0.789
      }
    },
    "aggregated": {
      "totalHits": 45,
      "totalMisses": 12,
      "totalSize": 50,
      "totalMaxSize": 200,
      "overallHitRate": 0.789
    }
  }
}
```

## 🔧 Configurações Específicas para UNO

### Cartas (Cards)
- **TTL**: 15 minutos (dados estáticos)
- **Tamanho**: 200 itens
- **Logging**: Ativado
- **Caminhos**: `/api/cards`, `/api/cards/*`

### Jogadores (Players)
- **TTL**: 5 minutos (dados semi-estáticos)
- **Tamanho**: 150 itens
- **Logging**: Ativado
- **Caminhos**: `/api/players`, `/api/players/*`

### Jogos Ativos (Active Games)
- **TTL**: 2 minutos (dados que mudam frequentemente)
- **Tamanho**: 100 itens
- **Logging**: Ativado
- **Caminhos**: `/api/games`, `/api/games/*`

### Pontuações (Scores)
- **TTL**: 10 minutos
- **Tamanho**: 80 itens
- **Logging**: Ativado
- **Caminhos**: `/api/scores`, `/api/scores/*`

### Regras (Rules)
- **TTL**: 30 minutos (dados que raramente mudam)
- **Tamanho**: 50 itens
- **Logging**: Desativado
- **Caminhos**: `/api/rules`, `/api/rules/*`

### Estatísticas (Stats)
- **TTL**: 5 minutos
- **Tamanho**: 60 itens
- **Logging**: Ativado
- **Caminhos**: `/api/stats`, `/api/stats/*`

## 🧪 Testes

### Executar Testes

```bash
# Testes do middleware principal
npm test -- --testPathPattern=memoization.test.ts

# Testes das configurações UNO
npm test -- --testPathPattern=uno-cache-config.test.ts

# Todos os testes de cache
npm test -- --testPathPattern="memoization|uno-cache-config"
```

### Cobertura de Testes

Os testes cobrem:
- ✅ Configuração de lista branca
- ✅ Geração de chaves de cache
- ✅ Política LRU
- ✅ Estatísticas do cache
- ✅ Limpeza automática
- ✅ Interceptação de respostas
- ✅ Configurações específicas do UNO

## 🚨 Considerações de Segurança

### Lista Branca vs Lista Negra

- **Lista Branca**: Mais seguro, permite cache apenas onde explicitamente configurado
- **Lista Negra**: Menos seguro, pode cachear dados sensíveis por engano

### Dados Sensíveis

- **Nunca cachear**: Tokens de autenticação, dados pessoais sensíveis
- **Cachear com cuidado**: Dados de usuário público, configurações
- **Cachear livremente**: Dados estáticos, regras do jogo

### Validação de Métodos

- **GET**: Seguro para cache na maioria dos casos
- **POST/PUT/DELETE**: Evitar cache (pode conter dados sensíveis)

## 📈 Benefícios

### Performance
- **Redução de latência**: Respostas em cache são instantâneas
- **Menos carga no banco**: Evita consultas repetidas
- **Melhor escalabilidade**: Suporta mais usuários simultâneos

### Experiência do Usuário
- **Respostas mais rápidas**: Especialmente em dispositivos móveis
- **Menos tempo de carregamento**: Interface mais responsiva
- **Melhor disponibilidade**: Funciona mesmo com problemas de banco

### Recursos do Sistema
- **Menos uso de CPU**: Evita processamento repetido
- **Menos uso de memória**: Cache compartilhado entre requisições
- **Menos tráfego de rede**: Reduz chamadas para APIs externas

## 🔍 Debugging e Troubleshooting

### Logs de Cache

```typescript
// Ativar logs para debug
const config = new MemoizationConfigBuilder()
  .enableLogging(true)
  .build();
```

### Verificar Status do Cache

```typescript
// Obter estatísticas em tempo real
const stats = middleware.getStats();
console.log('Cache hits:', stats.hits);
console.log('Cache misses:', stats.misses);
console.log('Hit rate:', stats.hitRate);
```

### Problemas Comuns

1. **Cache não funcionando**
   - Verificar se o caminho está na lista branca
   - Verificar se o método HTTP está permitido
   - Verificar logs de cache

2. **Cache muito pequeno**
   - Aumentar `maxSize` na configuração
   - Verificar se há vazamentos de memória

3. **Cache expirando muito rápido**
   - Aumentar `TTL` na configuração
   - Verificar se o `cleanupInterval` não está muito baixo

## 📚 Recursos Adicionais

### Exemplos de Uso
- `memoization-example.ts` - Exemplos práticos de implementação
- `uno-cache-usage.ts` - Como integrar com rotas UNO existentes

### Configurações Avançadas
- `uno-cache-config.ts` - Configurações otimizadas para diferentes tipos de dados
- `cache-admin-routes.ts` - Rotas para gerenciamento e monitoramento

### Utilitários
- `cache-key-generator.ts` - Geração de chaves únicas
- `cache-validator.ts` - Validação de requisições cacheáveis
- `memoization-config-builder.ts` - Builder pattern para configurações

## 🤝 Contribuição

Para contribuir com melhorias no middleware de cache:

1. **Teste suas mudanças**: Execute todos os testes antes de submeter
2. **Mantenha a compatibilidade**: Não quebre APIs existentes
3. **Documente mudanças**: Atualize este README quando necessário
4. **Siga o padrão**: Use a abordagem de lista branca para segurança

## 📝 Licença

Este middleware de cache é parte do projeto UNO e segue as mesmas diretrizes de licenciamento.
