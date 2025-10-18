# 🏪 API de Gestão de Estoque

Sistema completo de gestão de estoque com autenticação, autorização e CRUD para todas as entidades.

## 🚀 Tecnologias

- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **Sequelize** - ORM para banco de dados
- **MySQL** - Banco de dados
- **JWT** - Autenticação
- **Docker** - Containerização

## 📋 Funcionalidades

- ✅ Autenticação JWT
- ✅ Sistema de roles (ADMIN, OPERADOR, VISUALIZADOR)
- ✅ CRUD completo para todas as entidades
- ✅ Validação de dados
- ✅ Middlewares de segurança
- ✅ Docker e docker-compose

## 🛠️ Instalação

### Pré-requisitos

- Node.js 18+
- Docker e Docker Compose
- Git

### Passos

1. **Clone o repositório**

```bash
git clone <seu-repositorio>
cd meu-estoque-api
```

2. **Instale as dependências**

```bash
npm install
```

3. **Configure o ambiente**

```bash
cp .env.example .env
# Edite o arquivo .env com suas configurações
```

4. **Inicie o banco de dados**

```bash
docker-compose up -d mysql
```

5. **Inicie a aplicação**

```bash
npm run dev
```

## 📚 Endpoints da API

### Autenticação

- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Registro (apenas ADMIN)

### Usuários

- `GET /api/users` - Listar usuários
- `POST /api/users` - Criar usuário
- `GET /api/users/:id` - Buscar usuário
- `PUT /api/users/:id` - Atualizar usuário
- `DELETE /api/users/:id` - Remover usuário

### Departamentos

- `GET /api/departments` - Listar departamentos
- `POST /api/departments` - Criar departamento
- `GET /api/departments/:id` - Buscar departamento
- `PUT /api/departments/:id` - Atualizar departamento
- `DELETE /api/departments/:id` - Remover departamento

### Fornecedores

- `GET /api/suppliers` - Listar fornecedores
- `POST /api/suppliers` - Criar fornecedor
- `GET /api/suppliers/:id` - Buscar fornecedor
- `PUT /api/suppliers/:id` - Atualizar fornecedor
- `DELETE /api/suppliers/:id` - Remover fornecedor

### Itens

- `GET /api/items` - Listar itens
- `POST /api/items` - Criar item
- `GET /api/items/:id` - Buscar item
- `PUT /api/items/:id` - Atualizar item
- `DELETE /api/items/:id` - Remover item

## 🔐 Autenticação

Todas as rotas (exceto login/register) precisam do header:

```
Authorization: Bearer <seu_token>
```

## 🧪 Testes

```bash
# Testar API
node test-api.js

# Healthcheck
curl http://localhost:3000/health
```

## 🐳 Docker

```bash
# Iniciar tudo
docker-compose up -d

# Parar tudo
docker-compose down

# Ver logs
docker-compose logs -f app
```

## 📊 Estrutura do Banco

- **users** - Usuários do sistema
- **departments** - Departamentos
- **suppliers** - Fornecedores
- **items** - Itens do estoque

## 🔧 Desenvolvimento

```bash
# Modo desenvolvimento
npm run dev

# Modo produção
npm start
```

## 📝 Logs

O sistema gera logs detalhados para todas as operações:

- Criação de registros
- Atualizações
- Erros
- Autenticação

## 🚨 Troubleshooting

### Banco não conecta

```bash
# Verificar se MySQL está rodando
docker-compose ps

# Reiniciar banco
docker-compose restart mysql
```

### Erro de permissão

```bash
# Verificar logs
docker-compose logs app
```
