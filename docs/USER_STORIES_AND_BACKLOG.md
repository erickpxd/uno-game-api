# Histórias de Usuário e Backlog - Sistema de Tracking e Estatísticas

## Visão Geral

Este documento contém as histórias de usuário e o backlog para o sistema de tracking e estatísticas implementado na API UNO. O sistema permite rastrear o uso da API e gerar estatísticas detalhadas sobre o comportamento dos usuários.

---

## Histórias de Usuário

### **US-001: Rastreamento Automático de Requisições**
**Como** um administrador do sistema  
**Eu quero** que todas as requisições à API sejam automaticamente rastreadas  
**Para que** eu possa monitorar o uso da API em tempo real  

**Critérios de Aceitação:**
- ✅ Middleware deve capturar automaticamente todas as requisições
- ✅ Dados devem incluir: endpoint, método HTTP, status code, tempo de resposta
- ✅ Dados devem ser salvos no banco de dados
- ✅ Sistema deve funcionar sem impactar a performance da API


---

### **US-002: Visualização de Estatísticas de Requisições**
**Como** um analista de dados  
**Eu quero** visualizar o número total de requisições por endpoint e método  
**Para que** eu possa entender quais funcionalidades são mais utilizadas  

**Critérios de Aceitação:**
- ✅ Endpoint `/api/stats/requests` deve retornar total de requisições
- ✅ Resposta deve incluir breakdown por endpoint e método HTTP
- ✅ Dados devem ser atualizados em tempo real
- ✅ Formato de resposta deve ser JSON estruturado



---

### **US-003: Análise de Performance da API**
**Como** um desenvolvedor de performance  
**Eu quero** analisar os tempos de resposta médios, mínimos e máximos por endpoint  
**Para que** eu possa identificar gargalos e otimizar a API  

**Critérios de Aceitação:**
- ✅ Endpoint `/api/stats/response-times` deve retornar estatísticas de tempo
- ✅ Dados devem incluir: média, mínimo e máximo por endpoint
- ✅ Tempos devem ser calculados em milissegundos
- ✅ Dados devem ser precisos e atualizados


---

### **US-004: Monitoramento de Códigos de Status**
**Como** um administrador de sistemas  
**Eu quero** monitorar a distribuição de códigos de status HTTP  
**Para que** eu possa identificar problemas e garantir a qualidade da API  

**Critérios de Aceitação:**
- ✅ Endpoint `/api/stats/status-codes` deve retornar contagem por status code
- ✅ Dados devem incluir todos os códigos de status retornados
- ✅ Contagem deve ser precisa e atualizada
- ✅ Formato deve ser fácil de interpretar

---

### **US-005: Identificação de Endpoints Populares**
**Como** um gerente de produto  
**Eu quero** identificar quais endpoints são mais acessados  
**Para que** eu possa priorizar melhorias e recursos  

**Critérios de Aceitação:**
- ✅ Endpoint `/api/stats/popular-endpoints` deve retornar endpoint mais popular
- ✅ Resposta deve incluir contagem de requisições
- ✅ Dados devem ser baseados em histórico completo
- ✅ Sistema deve lidar com empates adequadamente


---

### **US-006: Análise Detalhada por Endpoint**
**Como** um analista técnico  
**Eu quero** obter estatísticas detalhadas de um endpoint específico  
**Para que** eu possa fazer análises profundas de performance  

**Critérios de Aceitação:**
- ✅ Endpoint `/api/stats/endpoint/:endpoint` deve retornar estatísticas específicas
- ✅ Dados devem incluir: total de requisições, tempo médio, códigos de status
- ✅ Sistema deve validar se o endpoint existe
- ✅ Resposta deve ser informativa mesmo para endpoints sem dados

---

## Backlog do Produto

#### **Epic: Sistema de Tracking**
- **US-001** Rastreamento Automático de Requisições (8 pontos)
- **US-002** Visualização de Estatísticas de Requisições (5 pontos)
- **US-003** Análise de Performance da API (6 pontos)
- **US-004** Monitoramento de Códigos de Status (4 pontos)
- **US-005** Identificação de Endpoints Populares (3 pontos)

**Total Sprint 1:** 26 pontos

1. **TASK-001** Implementar middleware de tracking (8h)
2. **TASK-002** Criar modelo ApiTracking no Prisma (2h)
3. **TASK-003** Implementar StatsRepository (6h)
4. **TASK-004** Implementar StatsService (4h)
5. **TASK-005** Implementar StatsController (4h)
6. **TASK-006** Criar rotas de estatísticas (2h)
7. **TASK-007** Integrar middleware na aplicação (1h)
8. **TASK-008** Implementar testes unitários (8h)
9. **TASK-009** Implementar testes de integração (4h)
10. **TASK-010** Documentação técnica (3h)

**Total de horas Sprint 1:** 42 horas

#### **Epic: Análises Detalhadas**
- **US-006** Análise Detalhada por Endpoint (5 pontos)

#### **Epic: Melhorias de Performance**
- **US-007** Cache de Estatísticas (8 pontos)
- **US-008** Filtros por Período (6 pontos)
- **US-009** Exportação de Dados (5 pontos)

#### **Tarefas Técnicas Sprint 2:**
1. **TASK-011** Implementar endpoint de análise detalhada (6h)
2. **TASK-012** Implementar sistema de cache Redis (8h)
3. **TASK-013** Adicionar filtros por data/hora (6h)
4. **TASK-014** Implementar exportação CSV/JSON (6h)
5. **TASK-015** Otimizar queries do banco de dados (4h)
6. **TASK-016** Implementar testes de performance (4h)
7. **TASK-017** Documentação de API atualizada (2h)


#### **Epic: Dashboard e Visualizações**
- **US-010** Dashboard Web de Estatísticas (13 pontos)
- **US-011** Gráficos e Visualizações (8 pontos)
- **US-012** Alertas de Performance (6 pontos)

#### **Epic: Integração e Automação**
- **US-013** Webhooks para Estatísticas (5 pontos)
- **US-014** Relatórios Automáticos (8 pontos)


## Definição de Pronto (DoD)

### **Para Histórias de Usuário:**
- ✅ Funcionalidade implementada conforme especificação
- ✅ Código revisado e aprovado
- ✅ Testes unitários implementados e passando
- ✅ Testes de integração implementados e passando
- ✅ Documentação técnica atualizada
- ✅ Funcionalidade testada em ambiente de desenvolvimento
- ✅ Código segue padrões de qualidade estabelecidos

### **Para Sprint:**
- ✅ Todas as histórias de usuário da sprint completadas
- ✅ Demo realizada para stakeholders
- ✅ Feedback coletado e documentado
- ✅ Retrospectiva da sprint realizada
- ✅ Próxima sprint planejada


## Arquitetura Técnica

### **Componentes Implementados:**

1. **Middleware de Tracking** (`src/middleware/tracking.ts`)
   - Captura dados de requisições automaticamente
   - Intercepta respostas para obter status codes
   - Salva dados no banco via Prisma

2. **Repositório de Estatísticas** (`src/repositories/statsRepository.ts`)
   - Agrega dados usando operações funcionais (reduce, map, filter)
   - Calcula estatísticas de performance
   - Gerencia queries otimizadas

3. **Serviço de Estatísticas** (`src/services/statsService.ts`)
   - Lógica de negócio para estatísticas
   - Formatação de respostas
   - Tratamento de erros

4. **Controller de Estatísticas** (`src/controllers/statsController.ts`)
   - Endpoints REST para estatísticas
   - Validação de parâmetros
   - Respostas HTTP padronizadas

5. **Rotas de Estatísticas** (`src/routes/statsRoutes.ts`)
   - Definição de endpoints
   - Mapeamento para controllers

### **Endpoints Implementados:**

| Endpoint | Método | Descrição | Status |
|----------|--------|-----------|--------|
| `/api/stats/requests` | GET | Total de requisições por endpoint/método | ✅ |
| `/api/stats/response-times` | GET | Tempos de resposta por endpoint | ✅ |
| `/api/stats/status-codes` | GET | Distribuição de códigos de status | ✅ |
| `/api/stats/popular-endpoints` | GET | Endpoints mais acessados | ✅ |
| `/api/stats/endpoint/:endpoint` | GET | Estatísticas de endpoint específico | ✅ |
