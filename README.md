# Gestão de Vendas — Trabalho M3

Aplicação Full-Stack da disciplina Programação Web, com Vue 3, Node.js, Express, MySQL, bcrypt e JWT.

## 1. Requisitos

- Node.js 20.19 ou superior (necessário para a versão atual do Vite incluída neste projeto).
- npm.
- MySQL em execução.
- Um navegador e Thunder Client ou Postman para testar a API.

Confira as versões instaladas:

```bash
node -v
npm -v
```

## 2. Banco de dados

Abra o MySQL Workbench ou o terminal MySQL e execute o conteúdo de `backend/sql/schema.sql`.

O script cria o banco `gestao_vendas` e as tabelas `usuarios` e `vendas`, caso ainda não existam.

## 3. Configurar e iniciar o backend

Abra um terminal:

```bash
cd backend
cp .env.example .env
```

Edite `backend/.env` e informe os dados reais da sua instalação do MySQL. Exemplo:

```env
PORT=3000
CORS_ORIGIN=http://localhost:5173
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=sua_senha_real_do_mysql
DB_NAME=gestao_vendas
JWT_SECRET=coloque_uma_chave_secreta_com_mais_de_32_caracteres_aqui
```

Instale as dependências e crie os dados de demonstração:

```bash
npm install
npm run db:seed
```

O seed cria/atualiza os três usuários e recria as dez vendas demonstrativas. **Atenção: ele apaga todas as linhas atuais da tabela `vendas` antes de inserir as dez vendas de teste.** Execute-o apenas no banco de desenvolvimento/demonstração.

Inicie o backend:

```bash
npm run dev
```

A mensagem esperada é parecida com:

```text
API ouvindo em http://localhost:3000
Origem permitida do frontend: http://localhost:5173
```

Teste no navegador:

`http://localhost:3000/api/health`

A resposta esperada é:

```json
{ "mensagem": "API funcionando." }
```

## 4. Usuários de teste

| Papel    | E-mail          | Senha       |
|----------|-----------------|-------------|
| Admin    | admin@email.com | admin123    |
| Vendedor | maria@email.com | vendedor123 |
| Vendedor | pedro@email.com | vendedor123 |

Essas credenciais são apenas para demonstração acadêmica local. Não as utilize em um sistema real.

## 5. Configurar e iniciar o frontend

Abra um segundo terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Acesse o endereço que o Vite apresentar, normalmente:

`http://localhost:5173`

O arquivo `frontend/.env` pode manter `VITE_API_URL=http://localhost:3000/api`.

## 6. Rotas da API

| Método | Endpoint          | Regra                        |
|--------|-------------------|------------------------------|
| POST   | `/api/auth/login` | Público                      |
| GET    | `/api/vendas`     | Token válido; vendedor vê só as próprias vendas, admin vê todas |
| GET    | `/api/vendas/:id` | Token válido e papel `admin` |
| GET    | `/api/health`     | Verificação simples da API   |

### Códigos HTTP esperados

- `200`: operação concluída.
- `400`: dados obrigatórios ausentes no login ou ID da venda inválido.
- `401`: token ausente, inválido ou expirado; ou credenciais de login inválidas.
- `403`: usuário autenticado sem permissão para aquela operação.
- `404`: venda ou endpoint não encontrado.
- `500`: erro interno, com mensagem pública genérica.

## 7. Testes rápidos no Thunder Client/Postman

### Login como vendedor

Método: `POST`

URL: `http://localhost:3000/api/auth/login`

Body → JSON:

```json
{
  "email": "maria@email.com",
  "senha": "vendedor123"
}
```

Copie o campo `token` da resposta.

### Consultar vendas do vendedor

Método: `GET`

URL: `http://localhost:3000/api/vendas`

Header:

```text
Authorization: Bearer COLE_O_TOKEN_AQUI
```

Maria deve receber cinco vendas. Pedro deve receber as outras cinco.

### Testar o bloqueio de detalhes do vendedor

Ainda usando o token de Maria:

Método: `GET`

URL: `http://localhost:3000/api/vendas/1`

Resultado esperado: `403 Forbidden`.

### Testar ausência de token

Faça `GET http://localhost:3000/api/vendas` sem o header Authorization.

Resultado esperado: `401 Unauthorized`.

### Login como administrador

Use:

```json
{
  "email": "admin@email.com",
  "senha": "admin123"
}
```

Com o token do admin:

- `GET /api/vendas` deve retornar as dez vendas e o nome do vendedor.
- `GET /api/vendas/1` deve retornar os dados da venda e nome/e-mail do vendedor.
- `GET /api/vendas/9999` deve retornar `404`, desde que essa venda não exista.
- `GET /api/vendas/abc` deve retornar `400`.

## 8. Como funciona a segurança

1. O login procura o usuário pelo e-mail no MySQL.
2. `bcrypt.compare` compara a senha informada com o hash salvo.
3. Em caso de sucesso, o backend assina um JWT com ID (`sub`) e papel do usuário. O token expira em uma hora.
4. O frontend envia `Authorization: Bearer <token>` nas próximas requisições.
5. O middleware `autenticar` verifica o token e coloca `{ id, papel }` em `req.usuario`.
6. O middleware `exigirPapel('admin')` impede vendedor de consultar detalhes.
7. Na listagem, o backend usa `req.usuario.id` para filtrar as vendas do vendedor diretamente na consulta SQL.

A guarda do Vue Router melhora a navegação, mas não substitui as verificações do backend. A API deve continuar respondendo corretamente mesmo quando testada diretamente pelo Thunder Client/Postman.

## 9. Estrutura principal

- `backend/src/server.js`: configura e inicia a API.
- `backend/src/config/database.js`: cria o pool de conexões MySQL.
- `backend/src/controllers`: lógica do login e das vendas.
- `backend/src/routes`: endpoints da API.
- `backend/src/middlewares/autenticar.js`: valida JWT.
- `backend/src/middlewares/exigirPapel.js`: verifica perfil.
- `backend/src/middlewares/errorHandler.js`: trata erros internos.
- `backend/scripts/seed.js`: cria dados de demonstração.
- `frontend/src/router/index.js`: define as rotas e a guarda de navegação.
- `frontend/src/services/api.js`: configura Axios e o envio do JWT.
- `frontend/src/services/session.js`: guarda e remove os dados da sessão.
- `frontend/src/views`: contém as três telas.

