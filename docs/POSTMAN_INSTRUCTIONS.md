# 🎮 **INSTRUÇÕES POSTMAN - API UNO**

## 📋 **COMO IMPORTAR A COLLECTION**

### **1. 🚀 Importar no Postman**
1. Abra o **Postman**
2. Clique em **Import** (canto superior esquerdo)
3. Selecione **File** 
4. Escolha o arquivo: `UNO_API_Postman_Collection.json`
5. Clique em **Import**

### **2. ⚙️ Configurar Environment (Opcional mas Recomendado)**
1. Clique na engrenagem ⚙️ (Settings)
2. Clique em **Environments**
3. Clique em **Add**
4. Nome: `UNO API Local`
5. Adicione essas variáveis:

```
base_url = http://localhost:3000
auth_token = (deixe vazio)
player_id = (deixe vazio)
game_id = (deixe vazio)
card_id = (deixe vazio)
```

6. Clique em **Save**
7. Selecione o environment `UNO API Local` no dropdown

---

## 🚀 **COMO USAR - PASSO A PASSO**

### **📋 ORDEM RECOMENDADA DE TESTE:**

#### **1. 💚 Health Check**
- **Pasta:** 🔐 Autenticação → 💚 Health Check
- **Ação:** Clique em **Send**
- **Resultado:** Deve retornar `"status": "OK"`

#### **2. 🔑 Registrar Jogador**
- **Pasta:** 🔐 Autenticação → 🔑 Registrar Jogador
- **Ação:** 
  1. Mude o `email` no Body para algo único (ex: `"leo_teste123@email.com"`)
  2. Clique em **Send**
- **Resultado:** Deve retornar `"message": "User registered successfully"`

#### **3. 🔑 Login**
- **Pasta:** 🔐 Autenticação → 🔑 Login
- **Ação:**
  1. Use o mesmo `email` que você registrou
  2. Clique em **Send**
- **Resultado:** 
  - Deve retornar um `access_token`
  - **MÁGICA:** O token é salvo automaticamente! ✨

#### **4. 📋 Listar Jogadores**
- **Pasta:** 👥 Jogadores → 📋 Listar Todos os Jogadores
- **Ação:** Clique em **Send**
- **Resultado:** 
  - Lista todos os jogadores
  - **MÁGICA:** O `player_id` é salvo automaticamente! ✨

#### **5. 🎯 Criar Jogo**
- **Pasta:** 🎮 Jogos → 🎯 Criar Jogo
- **Ação:** Clique em **Send**
- **Resultado:** 
  - Cria um novo jogo
  - **MÁGICA:** O `game_id` é salvo automaticamente! ✨

#### **6. 🚪 Entrar no Jogo**
- **Pasta:** 🎮 Jogos → 🚪 Entrar no Jogo
- **Ação:** Clique em **Send**
- **Resultado:** Jogador entra no jogo

#### **7. 🎬 Iniciar Jogo**
- **Pasta:** 🎮 Jogos → 🎬 Iniciar Jogo
- **Ação:** Clique em **Send**
- **Resultado:** Jogo é iniciado, cartas são distribuídas

#### **8. 👋 Ver Mão do Jogador**
- **Pasta:** 🃏 Cartas → 👋 Ver Mão do Jogador
- **Ação:** Clique em **Send**
- **Resultado:** 
  - Mostra as cartas na sua mão
  - **MÁGICA:** O `card_id` da primeira carta é salvo automaticamente! ✨

#### **9. 🎯 Jogar Carta**
- **Pasta:** 🃏 Cartas → 🎯 Jogar Carta
- **Ação:** Clique em **Send**
- **Resultado:** Joga a primeira carta da sua mão

#### **10. 📇 Comprar Carta**
- **Pasta:** 🃏 Cartas → 📇 Comprar Carta
- **Ação:** Clique em **Send**
- **Resultado:** Compra uma nova carta

---

## ✨ **FUNCIONALIDADES AUTOMÁTICAS**

### **🤖 Scripts Automáticos Incluídos:**
- ✅ **Login:** Salva o token automaticamente
- ✅ **Listar Jogadores:** Salva o player_id automaticamente
- ✅ **Criar Jogo:** Salva o game_id automaticamente
- ✅ **Ver Mão:** Salva o card_id automaticamente

### **🔗 Variáveis Automáticas:**
- `{{base_url}}` - URL base da API
- `{{auth_token}}` - Token de autenticação
- `{{player_id}}` - ID do jogador
- `{{game_id}}` - ID do jogo
- `{{card_id}}` - ID da carta

---

## 🎯 **ENDPOINTS ORGANIZADOS POR PASTA**

### **🔐 Autenticação (5 endpoints)**
- 💚 Health Check
- 🔑 Registrar Jogador
- 🔑 Login (salva token automaticamente)
- 👤 Ver Perfil
- 🔚 Logout

### **👥 Jogadores (2 endpoints)**
- 📋 Listar Todos os Jogadores (salva player_id automaticamente)
- 🔍 Ver Jogador por ID

### **🎮 Jogos (9 endpoints)**
- 🎯 Criar Jogo (salva game_id automaticamente)
- 🔍 Ver Jogo por ID
- 🚪 Entrar no Jogo
- 👥 Ver Jogadores do Jogo
- 🎬 Iniciar Jogo
- 📊 Ver Estado do Jogo
- 🎯 Ver Jogador Atual
- 🏆 Ver Pontuações
- 🚪 Sair do Jogo
- 🏁 Finalizar Jogo

### **🃏 Cartas (3 endpoints)**
- 👋 Ver Mão do Jogador (salva card_id automaticamente)
- 📇 Comprar Carta
- 🎯 Jogar Carta

---

## 🔧 **PERSONALIZAÇÕES**

### **🎨 Mudar Dados do Body:**
1. Clique na aba **Body**
2. Edite o JSON conforme necessário
3. Exemplo para registrar:
```json
{
  "username": "seu_nome_aqui",
  "email": "seu_email@teste.com",
  "password": "sua_senha123"
}
```

### **🎮 Mudar Dados do Jogo:**
```json
{
  "title": "Minha Partida Épica",
  "status": "WAITING",
  "maxPlayers": 6
}
```

### **🃏 Cores Válidas para Cartas:**
- `"RED"`
- `"BLUE"`
- `"GREEN"`
- `"YELLOW"`
- `"WILD"`

---

## 🚨 **TROUBLESHOOTING**

### **❌ Token Expirado:**
- Execute novamente: **🔑 Login**
- O token será atualizado automaticamente

### **❌ Player ID não encontrado:**
- Execute: **📋 Listar Todos os Jogadores**
- O player_id será salvo automaticamente

### **❌ Game ID não encontrado:**
- Execute: **🎯 Criar Jogo**
- O game_id será salvo automaticamente

### **❌ Card ID não encontrado:**
- Execute: **👋 Ver Mão do Jogador**
- O card_id será salvo automaticamente

---

## 🎉 **PRONTO PARA USAR!**

A collection está **100% configurada** e **pronta para usar**!

**Basta seguir a ordem recomendada e todos os IDs serão salvos automaticamente!** ✨

**Divirta-se testando a API UNO!** 🚀🎮 