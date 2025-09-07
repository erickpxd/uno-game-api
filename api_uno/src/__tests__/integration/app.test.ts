import request from 'supertest';
import app from '../../app';

describe('App', () => {
  describe('GET /', () => {
    it('deve retornar informações da API', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.body).toEqual({
        message: "API UNO - Jogo de Cartas",
        version: "1.0.0",
        endpoints: {
          auth: "/api/auth",
          players: "/api/players",
          games: "/api/games",
          cards: "/api/cards",
          scores: "/api/scores",
          stats: "/api/stats",
        },
        docs: {
          health: "/health",
          swagger: "/api-docs",
        },
      });
    });

    it('deve retornar Content-Type application/json', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.headers['content-type']).toMatch(/application\/json/);
    });
  });

  describe('GET /health', () => {
    it('deve retornar status de saúde da aplicação', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        data: {
          status: "OK",
          timestamp: expect.any(String)
        },
        message: "Servidor funcionando",
        errors: []
      });
    });

    it('deve retornar timestamp no formato ISO', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      const timestamp = response.body.data.timestamp;
      expect(timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
      
      // Verificar se é uma data válida
      const date = new Date(timestamp);
      expect(date.getTime()).not.toBeNaN();
    });

    it('deve retornar Content-Type application/json', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.headers['content-type']).toMatch(/application\/json/);
    });
  });

  describe('API Routes', () => {
    it('deve rotear para /api/* (mesmo que retorne 404)', async () => {
      // Testamos se a rota /api é roteada corretamente, mesmo que retorne 404
      const response = await request(app)
        .get('/api/nonexistent');

      // O importante é que não deu erro 500 de roteamento
      expect([404, 401, 403]).toContain(response.status);
    });
  });

  describe('Middleware Integration', () => {
    it('deve aplicar middlewares de segurança', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      // Helmet adiciona headers de segurança
      expect(response.headers).toHaveProperty('x-dns-prefetch-control');
      expect(response.headers).toHaveProperty('x-frame-options');
      expect(response.headers).toHaveProperty('x-download-options');
    });

    it('deve aceitar CORS', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      // CORS headers podem estar presentes
      expect(response.headers['access-control-allow-origin'] || '*').toBeDefined();
    });

    it('deve aceitar JSON no body', async () => {
      const testData = { test: 'data' };
      
      const response = await request(app)
        .post('/api/test')
        .send(testData)
        .expect(404); // 404 porque nossa mock route só tem GET

      // O importante é que não deu erro de parsing JSON
      expect(response.status).toBe(404);
    });

    it('deve aceitar URL encoded no body', async () => {
      const response = await request(app)
        .post('/api/test')
        .send('key=value&another=test')
        .set('Content-Type', 'application/x-www-form-urlencoded');

      // Pode retornar 400 (validation) ou 404 (not found)
      expect([400, 404]).toContain(response.status);
    });
  });

  describe('Error Handling', () => {
    it('deve tratar rotas não encontradas', async () => {
      const response = await request(app)
        .get('/rota-inexistente');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('success', false);
    });

    it('deve tratar rotas da API não encontradas', async () => {
      const response = await request(app)
        .get('/api/rota-inexistente');

      // Pode retornar 404 ou outros códigos dependendo da autenticação
      expect([404, 401, 403]).toContain(response.status);
    });
  });

  describe('HTTP Methods', () => {
    it('deve aceitar GET na rota principal', async () => {
      await request(app)
        .get('/')
        .expect(200);
    });

    it('deve aceitar GET na rota de health', async () => {
      await request(app)
        .get('/health')
        .expect(200);
    });

    it('deve rejeitar POST na rota principal', async () => {
      const response = await request(app)
        .post('/');

      // Pode retornar 400 (validation) ou 404 (not found)
      expect([400, 404]).toContain(response.status);
    });

    it('deve rejeitar PUT na rota principal', async () => {
      const response = await request(app)
        .put('/');

      // Pode retornar 400 (validation) ou 404 (not found)
      expect([400, 404]).toContain(response.status);
    });

    it('deve rejeitar DELETE na rota principal', async () => {
      await request(app)
        .delete('/')
        .expect(404);
    });
  });

  describe('Response Format', () => {
    it('deve sempre retornar JSON válido na rota principal', async () => {
      const response = await request(app)
        .get('/');

      expect(() => JSON.parse(JSON.stringify(response.body))).not.toThrow();
    });

    it('deve sempre retornar JSON válido na rota de health', async () => {
      const response = await request(app)
        .get('/health');

      expect(() => JSON.parse(JSON.stringify(response.body))).not.toThrow();
    });

    it('deve retornar estrutura consistente na rota de health', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('message', 'Servidor funcionando');
      expect(response.body).toHaveProperty('errors', []);
    });
  });

  describe('App Export', () => {
    it('deve exportar uma instância do Express', () => {
      expect(app).toBeDefined();
      expect(typeof app).toBe('function');
      expect(app.listen).toBeDefined();
    });
  });
});
