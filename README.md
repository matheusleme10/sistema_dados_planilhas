# PG Manager — Sistema de Gerenciamento PostgreSQL

Painel web completo para criar tabelas, inserir dados em massa e importar CSVs no PostgreSQL.

---

## Estrutura
```
sistema-pg/
  backend/
    server.js       ← API Node.js
    package.json
  frontend/
    index.html      ← Interface web (deploy na Vercel)
```

---

## 1. Backend (Railway)

### Deploy no Railway
1. Acesse https://railway.app e crie uma conta
2. Clique em **New Project → Deploy from GitHub** (ou **Empty Project**)
3. Faça upload da pasta `backend/` ou conecte o repositório
4. O Railway detecta automaticamente o Node.js
5. Após o deploy, copie a URL gerada (ex: `https://sistema-pg-backend.up.railway.app`)

### Rodar localmente (desenvolvimento)
```bash
cd backend
npm install
node server.js
# API rodando em http://localhost:3001
```

---

## 2. Frontend (Vercel)

### Deploy na Vercel
1. Acesse https://vercel.com
2. Clique em **Add New Project → Upload**
3. Faça upload da pasta `frontend/`
4. Deploy automático — você recebe uma URL pública

### Rodar localmente
Basta abrir o arquivo `frontend/index.html` no navegador.

---

## 3. Configuração

Na tela de **Conexão** do sistema:
- Preencha host, porta, usuário, senha e database do seu PostgreSQL
- Em **URL da API**, coloque a URL do seu backend no Railway
- Clique em **Testar Conexão**

---

## Funcionalidades

### 🏗️ Criar Tabela
- Selecione o schema
- Digite o nome da tabela
- Adicione colunas com nome, tipo SQL, NOT NULL e Primary Key

### 📋 Inserir Dados em Massa
- Selecione schema e tabela
- Veja as colunas disponíveis e a ordem
- Copie linhas do Excel/Google Sheets e cole na área de texto
- Envio em lotes de 500 linhas para máxima performance

### 📂 Importar CSV
- Suporta arquivos com 56.000+ linhas
- Configurações de separador (vírgula, ponto-e-vírgula, tab, pipe)
- Suporte a UTF-8 e ISO-8859-1 (Latin)
- Preview das primeiras linhas antes de importar

### 📊 Visualizar Dados
- Paginação de 100 registros por vez
- Estatísticas (total de registros, colunas)
- Suporte a qualquer schema/tabela

---

## Tipos SQL suportados na criação de tabelas
TEXT, VARCHAR(255), INTEGER, BIGINT, NUMERIC, DECIMAL, BOOLEAN, DATE, TIMESTAMP, JSONB, UUID, SERIAL, BIGSERIAL

---

## Dicas de uso

**Para importar as 56k linhas históricas:**
1. Vá em **Importar CSV**
2. Selecione o schema e tabela de destino
3. Faça upload do arquivo CSV exportado do Google Sheets
4. Configure o separador correto
5. Clique em Importar — o sistema envia em lotes automáticos

**Para colar dados do Excel/Sheets:**
1. Vá em **Inserir Dados**
2. Selecione schema e tabela
3. No Excel/Sheets, selecione as linhas (SEM cabeçalho) e copie (Ctrl+C)
4. Cole na área de texto (Ctrl+V)
5. Confira o preview e clique em Enviar
