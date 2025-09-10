#!/bin/bash

# Script para executar testes End-to-End (E2E)
# Este script configura o ambiente e executa todos os testes E2E

set -e  # Parar se qualquer comando falhar

echo "🚀 Iniciando testes End-to-End (E2E) para UNO API"
echo "=================================================="

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configurações
BASE_URL="http://localhost:3000"
TIMEOUT=30
MAX_RETRIES=5
RETRY_DELAY=2

# Função para verificar se API está rodando
check_api_health() {
    echo -e "${BLUE}🔍 Verificando se API está rodando...${NC}"
    
    for i in $(seq 1 $MAX_RETRIES); do
        if curl -s -f "$BASE_URL/health" > /dev/null 2>&1; then
            echo -e "${GREEN}✅ API está rodando em $BASE_URL${NC}"
            return 0
        else
            echo -e "${YELLOW}⏳ Tentativa $i/$MAX_RETRIES: API não está respondendo, aguardando...${NC}"
            sleep $RETRY_DELAY
        fi
    done
    
    echo -e "${RED}❌ API não está rodando em $BASE_URL${NC}"
    echo -e "${YELLOW}💡 Para iniciar a API, execute:${NC}"
    echo "   cd api_uno"
    echo "   docker-compose -f docker-compose.db.yml up -d"
    echo "   npm run dev"
    return 1
}

# Função para verificar dependências
check_dependencies() {
    echo -e "${BLUE}🔍 Verificando dependências...${NC}"
    
    # Verificar se node_modules existe
    if [ ! -d "node_modules" ]; then
        echo -e "${YELLOW}📦 Instalando dependências...${NC}"
        npm install
    fi
    
    # Verificar se jest está disponível
    if ! npx jest --version > /dev/null 2>&1; then
        echo -e "${RED}❌ Jest não está instalado${NC}"
        return 1
    fi
    
    echo -e "${GREEN}✅ Dependências verificadas${NC}"
    return 0
}

# Função para executar testes específicos
run_test_suite() {
    local suite_name=$1
    local test_pattern=$2
    
    echo -e "${BLUE}🧪 Executando: $suite_name${NC}"
    echo "----------------------------------------"
    
    if npx jest --config jest.e2e.config.js --testNamePattern="$test_pattern" --verbose; then
        echo -e "${GREEN}✅ $suite_name: PASSOU${NC}"
        return 0
    else
        echo -e "${RED}❌ $suite_name: FALHOU${NC}"
        return 1
    fi
}

# Função principal para executar todos os testes E2E
run_all_e2e_tests() {
    echo -e "${BLUE}🧪 Executando todos os testes E2E...${NC}"
    echo "=========================================="
    
    local failed_tests=0
    local total_tests=0
    
    # Lista de suites de teste
    declare -A test_suites=(
        ["Autenticação"]="E2E - Fluxo de Autenticação"
        ["Gerenciamento de Jogos"]="E2E - Gerenciamento de Jogos"
        ["Fluxo de Partida UNO"]="E2E - Fluxo Completo de Partida UNO"
        ["Regras do UNO"]="E2E - Regras Específicas do UNO"
        ["Estatísticas"]="E2E - Estatísticas e Analytics"
    )
    
    # Executar cada suite
    for suite_name in "${!test_suites[@]}"; do
        total_tests=$((total_tests + 1))
        
        echo -e "\n${YELLOW}📋 Suite $total_tests: $suite_name${NC}"
        
        if run_test_suite "$suite_name" "${test_suites[$suite_name]}"; then
            echo -e "${GREEN}✅ Suite '$suite_name' passou${NC}"
        else
            echo -e "${RED}❌ Suite '$suite_name' falhou${NC}"
            failed_tests=$((failed_tests + 1))
        fi
        
        echo "----------------------------------------"
        sleep 1  # Pausa entre suites
    done
    
    # Relatório final
    echo -e "\n${BLUE}📊 RELATÓRIO FINAL DOS TESTES E2E${NC}"
    echo "=================================="
    echo -e "Total de suites: $total_tests"
    echo -e "Suites que passaram: $((total_tests - failed_tests))"
    echo -e "Suites que falharam: $failed_tests"
    
    if [ $failed_tests -eq 0 ]; then
        echo -e "\n${GREEN}🎉 TODOS OS TESTES E2E PASSARAM!${NC}"
        return 0
    else
        echo -e "\n${RED}💥 $failed_tests suite(s) falharam${NC}"
        return 1
    fi
}

# Função para executar teste rápido
run_quick_test() {
    echo -e "${BLUE}⚡ Executando teste rápido de conectividade...${NC}"
    
    # Teste básico de health check
    if curl -s -f "$BASE_URL/health" | grep -q "OK"; then
        echo -e "${GREEN}✅ API respondendo corretamente${NC}"
        
        # Teste básico de autenticação
        echo -e "${BLUE}🔐 Testando endpoint de registro...${NC}"
        
        local test_user="{\"username\":\"quicktest_$(date +%s)\",\"email\":\"quicktest_$(date +%s)@test.com\",\"password\":\"test123\"}"
        
        if curl -s -X POST "$BASE_URL/api/auth/register" \
           -H "Content-Type: application/json" \
           -d "$test_user" | grep -q "success\|registered"; then
            echo -e "${GREEN}✅ Teste rápido passou${NC}"
            return 0
        else
            echo -e "${YELLOW}⚠️  Endpoint de registro pode ter problemas${NC}"
            return 1
        fi
    else
        echo -e "${RED}❌ API não está respondendo corretamente${NC}"
        return 1
    fi
}

# Função para mostrar ajuda
show_help() {
    echo "🧪 Script de Testes End-to-End (E2E) - UNO API"
    echo ""
    echo "Uso: $0 [opção]"
    echo ""
    echo "Opções:"
    echo "  --all, -a      Executar todos os testes E2E (padrão)"
    echo "  --quick, -q    Executar teste rápido de conectividade"
    echo "  --auth         Executar apenas testes de autenticação"
    echo "  --game         Executar apenas testes de gerenciamento de jogos"
    echo "  --uno          Executar apenas testes de regras do UNO"
    echo "  --stats        Executar apenas testes de estatísticas"
    echo "  --help, -h     Mostrar esta ajuda"
    echo ""
    echo "Exemplos:"
    echo "  $0                 # Executar todos os testes"
    echo "  $0 --quick         # Teste rápido"
    echo "  $0 --auth          # Apenas autenticação"
    echo ""
    echo "Pré-requisitos:"
    echo "  - API rodando em $BASE_URL"
    echo "  - Banco de dados PostgreSQL configurado"
    echo "  - Dependências npm instaladas"
}

# Função principal
main() {
    local option="${1:-all}"
    
    case $option in
        --help|-h)
            show_help
            exit 0
            ;;
        --quick|-q)
            check_api_health || exit 1
            run_quick_test
            ;;
        --auth)
            check_api_health || exit 1
            check_dependencies || exit 1
            run_test_suite "Autenticação" "E2E - Fluxo de Autenticação"
            ;;
        --game)
            check_api_health || exit 1
            check_dependencies || exit 1
            run_test_suite "Gerenciamento de Jogos" "E2E - Gerenciamento de Jogos"
            ;;
        --uno)
            check_api_health || exit 1
            check_dependencies || exit 1
            run_test_suite "Regras do UNO" "E2E - Regras Específicas do UNO"
            ;;
        --stats)
            check_api_health || exit 1
            check_dependencies || exit 1
            run_test_suite "Estatísticas" "E2E - Estatísticas e Analytics"
            ;;
        --all|-a|all|"")
            check_api_health || exit 1
            check_dependencies || exit 1
            run_all_e2e_tests
            ;;
        *)
            echo -e "${RED}❌ Opção inválida: $option${NC}"
            show_help
            exit 1
            ;;
    esac
}

# Verificar se estamos no diretório correto
if [ ! -f "package.json" ] || [ ! -f "jest.e2e.config.js" ]; then
    echo -e "${RED}❌ Execute este script a partir do diretório api_uno${NC}"
    exit 1
fi

# Executar função principal
main "$@"

# Código de saída
exit_code=$?

if [ $exit_code -eq 0 ]; then
    echo -e "\n${GREEN}🎉 Testes E2E concluídos com sucesso!${NC}"
else
    echo -e "\n${RED}💥 Testes E2E falharam. Verifique os logs acima.${NC}"
fi

exit $exit_code
