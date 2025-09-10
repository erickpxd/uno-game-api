-- Este arquivo é executado automaticamente quando o container do PostgreSQL é criado
-- Configurações iniciais para o banco de dados UNO

-- Criar extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Configurar timezone
SET timezone = 'UTC';

-- Mensagem de inicialização
SELECT 'Banco de dados UNO inicializado com sucesso!' as message;