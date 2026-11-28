# GameVault

![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![Tests](https://img.shields.io/badge/tests-923%20passed-brightgreen)
![Environment](https://img.shields.io/badge/environment-sandbox-orange)

## Sobre o projeto

O GameVault é uma plataforma full stack demonstrativa de
distribuição digital de jogos, desenvolvida como solução
para um desafio técnico de desenvolvimento Full Stack.

Inspirado em plataformas de distribuição digital, o projeto
oferece uma experiência completa de navegação, seleção de
produtos, gerenciamento de carrinho, checkout, processamento
de pagamentos simulados e aquisição de jogos.

Seu principal diferencial técnico é uma arquitetura modular
de integração com gateways de pagamento, permitindo a
implementação de novos provedores sem acoplar as regras de
negócio às particularidades de uma API externa.

> Todas as operações financeiras são realizadas exclusivamente
> em ambiente sandbox. Nenhum pagamento real é processado.
> Os jogos, preços e licenças possuem finalidade demonstrativa.

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Fluxo de pagamento](#fluxo-de-pagamento)
- [Controle de estoque](#controle-de-estoque)
- [Integração com gateways](#integração-com-gateways)
- [Executando com Docker](#executando-com-docker)
- [Execução local](#execução-local)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Painel administrativo](#painel-administrativo)
- [Documentação da API](#documentação-da-api)
- [Testes automatizados](#testes-automatizados)
- [Integração contínua](#integração-contínua)
- [Segurança](#segurança)
- [Limitações conhecidas](#limitações-conhecidas)
- [Utilização de inteligência artificial](#utilização-de-inteligência-artificial)

## Funcionalidades

### Loja

- Catálogo demonstrativo com 20 jogos e 6 categorias.
- Capas e banners individuais em formato WebP.
- Imagens padrão armazenadas localmente, sem dependência
  de serviços externos durante a navegação.
- Carrossel de jogos em destaque.
- Pesquisa de jogos.
- Filtros por categoria.
- Ordenação e paginação.
- Páginas individuais de produtos.
- Temas dinâmicos baseados na identidade visual dos jogos.
- Indicadores de disponibilidade, estoque baixo e jogos esgotados.
- Interface responsiva.
- Estados de carregamento, erro e ausência de resultados.

### Autenticação

- Cadastro e login.
- Autenticação baseada em JWT.
- Armazenamento de senhas utilizando Argon2id.
- Gerenciamento de sessão.
- Rotas protegidas.
- Controle de acesso baseado em papéis (RBAC).
- Perfis CUSTOMER e ADMIN.

### Carrinho e checkout

- Carrinho persistente no navegador.
- Revalidação de disponibilidade antes do checkout.
- Reserva transacional de estoque durante a criação do pagamento.
- Criação de pedidos.
- Validação de preços no backend.
- Seleção de gateways disponíveis.
- Geração de pagamentos PIX simulados.
- Simulação de aprovação, recusa e cancelamento.
- Consulta de status diretamente no gateway.
- Recuperação de pagamentos pendentes.
- Controle de idempotência.
- Prevenção de pagamentos duplicados.
- Tratamento de falhas de comunicação.

### Biblioteca e histórico

- Biblioteca individual por usuário.
- Liberação de jogos após aprovação simulada.
- Histórico de pedidos com paginação.
- Identificação de jogos adquiridos no catálogo.
- Prevenção de compras duplicadas.
- Recuperação de checkout pelo histórico.

### Administração

- Painel administrativo protegido.
- Listagem de gateways cadastrados.
- Ativação e desativação de gateways.
- Identificação de adaptadores implementados.
- Atualização da disponibilidade de gateways no checkout.
- Cadastro, edição, desativação e reativação de jogos.
- Busca, filtros e paginação do catálogo administrativo.
- Controle de estoque total, reservado e disponível.
- Upload de capas e banners com pré-visualização.
- Personalização da cor de destaque dos jogos.

## Tecnologias

### Backend

| Tecnologia | Finalidade |
|---|---|
| Node.js 24 | Ambiente de execução |
| TypeScript | Tipagem estática |
| Express | API REST |
| PostgreSQL | Persistência de dados |
| Prisma ORM | Acesso ao banco e migrations |
| Zod | Validação de dados |
| Argon2id | Hash de senhas |
| JSON Web Token | Autenticação |
| Helmet | Headers de segurança |
| Express Rate Limit | Limitação de requisições |
| Multer | Recebimento de imagens multipart |
| Sharp | Validação, redimensionamento e conversão de imagens |
| Swagger / OpenAPI | Documentação da API |
| Vitest | Testes automatizados |
| Supertest | Testes de integração HTTP |

### Frontend

| Tecnologia | Finalidade |
|---|---|
| React | Interface de usuário |
| TypeScript | Tipagem estática |
| Vite | Desenvolvimento e build |
| Tailwind CSS | Estilização responsiva |
| React Router | Navegação |
| TanStack Query | Estado assíncrono e cache |
| Axios | Comunicação HTTP |
| React Hook Form | Gerenciamento de formulários |
| Zod | Validação de formulários |
| Lucide React | Iconografia |
| Vitest | Testes automatizados |
| React Testing Library | Testes de componentes |

### Infraestrutura

- Docker.
- Docker Compose.
- Nginx.
- GitHub Actions.
- PostgreSQL isolado para testes de integração.

## Arquitetura

O projeto utiliza uma arquitetura modular, com separação
entre apresentação, regras de negócio, persistência e
integrações externas.

```mermaid
flowchart TD
    USER[Usuário] --> WEB[React + TypeScript]
    WEB --> NGINX[Nginx]
    NGINX --> API[API REST - Express]

    API --> MW[Autenticação e validação]
    MW --> CTRL[Controllers]
    CTRL --> SVC[Services]

    SVC --> REPO[Repositories]
    REPO --> ORM[Prisma ORM]
    ORM --> DB[(PostgreSQL)]
    SVC --> IMG[Processamento de imagens - Sharp]
    IMG --> VOL[(Volume de imagens)]

    SVC --> REG[Gateway Registry]
    REG --> ADAPTER[Juntos Se Faz Adapter]
    ADAPTER --> SANDBOX[Juntos Se Faz Sandbox]
```

### Organização do projeto

```text
gamevault/
├── .github/
│   └── workflows/
├── backend/
│   ├── prisma/
│   ├── scripts/
│   ├── src/
│   │   ├── config/
│   │   ├── docs/
│   │   ├── errors/
│   │   ├── middlewares/
│   │   ├── modules/
│   │   └── utils/
│   ├── tests/
│   └── Dockerfile
├── frontend/
│   ├── public/
│   ├── src/
│   ├── Dockerfile
│   └── nginx.conf
├── docs/
│   └── ai-usage.md
├── scripts/
│   └── test-backend.sh
├── docker-compose.yml
├── docker-compose.test.yml
└── README.md
```

### Separação de responsabilidades

- **Controllers:** recebem requisições e retornam respostas HTTP.
- **Services:** executam as regras de negócio.
- **Repositories:** encapsulam operações de persistência.
- **Schemas:** validam dados de entrada e respostas externas.
- **Middlewares:** aplicam autenticação, autorização e tratamento de erros.
- **Adapters:** encapsulam particularidades dos gateways externos.

### Padrões de projeto

| Padrão | Aplicação |
|---|---|
| Adapter | Normalização das operações de gateways |
| Strategy | Seleção da implementação de pagamento |
| Registry | Registro e resolução dos gateways disponíveis |
| Repository | Separação entre negócio e persistência |
| Dependency Injection | Redução de acoplamento e suporte a testes |

## Fluxo de pagamento

```mermaid
sequenceDiagram
    actor U as Usuário
    participant F as Frontend
    participant A as Backend
    participant D as PostgreSQL
    participant G as Gateway Sandbox

    U->>F: Seleciona jogos e inicia checkout
    F->>A: Solicita criação do pedido
    A->>D: Consulta preços e disponibilidade
    A->>D: Persiste pedido pendente
    A-->>F: Retorna pedido

    F->>A: Solicita pagamento com chave de idempotência
    A->>D: Reserva pagamento e estoque atomicamente
    A->>G: Cria pagamento PIX simulado
    G-->>A: Retorna identificador e código PIX
    A->>D: Persiste dados do pagamento
    A-->>F: Retorna pagamento pendente

    U->>F: Solicita aprovação simulada
    F->>A: Solicita simulação
    A->>D: Valida e reserva transição
    A->>G: Solicita aprovação
    G-->>A: Confirma aprovação simulada

    A->>D: Consome reserva e atualiza pagamento, pedido e biblioteca
    A-->>F: Retorna confirmação
    F-->>U: Exibe compra concluída
```

### Consistência financeira

Os valores monetários são armazenados em centavos inteiros.

O backend consulta os preços diretamente no banco de dados,
sem utilizar valores fornecidos pelo navegador como fonte
oficial do pedido.

A aprovação de um pagamento atualiza seu status, o pedido,
o estoque e a biblioteca do usuário dentro de uma única
transação PostgreSQL.

Transações serializáveis, restrições de unicidade e chaves
de idempotência são utilizadas para reduzir condições de
corrida e impedir duplicações.

## Controle de estoque

Cada jogo possui estoque total (`stock`) e estoque reservado
(`reservedStock`). O estoque disponível é calculado por
`stock - reservedStock`.

| Estado | Unidades disponíveis |
|---|---:|
| `available` | Mais de 5 |
| `low` | 1 a 5 |
| `out` | 0 |

O catálogo inicial contém 50 unidades demonstrativas por jogo.
O seed preserva alterações administrativas nos jogos existentes.

### Ciclo de vida das reservas

- A criação do pedido verifica a disponibilidade, mas não reserva unidades.
- A criação do pagamento reserva uma unidade por jogo antes da chamada externa.
- A aprovação consome a reserva, reduzindo o estoque total e o reservado.
- A recusa, o cancelamento ou uma falha definitiva na criação liberam a reserva.
- Resultados externos incertos preservam a reserva por segurança.
- Repetições idempotentes não criam reservas duplicadas.

As reservas são persistidas em `StockReservation`, com estados
`RESERVED`, `CONSUMED` e `RELEASED`. Atualizações condicionais,
transações serializáveis e restrições no PostgreSQL protegem
contra vendas concorrentes acima da disponibilidade e contadores inválidos.

O catálogo público expõe apenas `availableStock` e `stockStatus`.
Os contadores internos ficam disponíveis na API administrativa.
O carrinho revalida a disponibilidade, mas a decisão definitiva
sobre a reserva permanece no backend.

## Integração com gateways

### Provedores

| Gateway | Ambiente | Situação |
|---|---|---|
| Juntos Se Faz | Sandbox | Implementado |
| Pagsmile | Não configurado | Não implementado |

O gateway Juntos Se Faz foi escolhido por disponibilizar
acesso a um ambiente de testes adequado ao desafio.

A integração com a Pagsmile não foi implementada devido
aos requisitos de acesso e habilitação do provedor.

### Juntos Se Faz

- Site: https://www.juntosefaz.com.br/gateway
- Autenticação: Bearer Token.
- Comunicação: HTTP com JSON.
- Método implementado: PIX simulado.
- Credenciais mantidas exclusivamente no backend.

Operações externas utilizadas:

| Método | Endpoint | Finalidade |
|---|---|---|
| POST | `/payments` | Criar pagamento |
| GET | `/payments/:id` | Consultar pagamento |
| POST | `/payments/:id/approve` | Simular aprovação |
| POST | `/payments/:id/decline` | Simular recusa |
| POST | `/payments/:id/cancel` | Simular cancelamento |

### Comportamento do sandbox

O sandbox utilizado possui comportamento stateless.

Uma consulta externa pode retornar um estado demonstrativo
diferente daquele obtido anteriormente em uma operação de
simulação.

Por esse motivo, o PostgreSQL mantém o estado persistido
das transações do GameVault.

A consulta externa é disponibilizada separadamente e não
sobrescreve automaticamente o estado local.

### Extensibilidade

```mermaid
flowchart TD
    SERVICE[Payment Service] --> REGISTRY[Gateway Registry]
    REGISTRY --> INTERFACE[PaymentGateway]
    INTERFACE --> JUNTOS[Juntos Se Faz Adapter]
    INTERFACE -. Extensão futura .-> FUTURE[Novo Gateway Adapter]
```

Para integrar um novo provedor:

1. Implementar a interface `PaymentGateway`.
2. Normalizar requisições, respostas e estados externos.
3. Implementar validação e tratamento de erros.
4. Registrar o adaptador no `GatewayRegistry`.
5. Cadastrar o provedor no banco de dados.
6. Configurar suas credenciais no backend.
7. Implementar testes unitários e de integração.

O painel administrativo permite controlar a disponibilidade
dos adaptadores existentes. A implementação de um novo
provedor exige alterações no código do backend.

## Executando com Docker

### Pré-requisitos

- Git.
- Docker.
- Docker Compose v2.
- Token de acesso ao sandbox Juntos Se Faz.

### 1. Clonar o repositório

```bash
git clone https://github.com/KauanPSilva/gamevault.git
cd gamevault
```

### 2. Configurar o ambiente

```bash
cp backend/.env.example backend/.env
```

Gere uma chave JWT:

```bash
openssl rand -hex 32
```

Preencha no arquivo `backend/.env`:

```env
JUNTOS_SE_FAZ_API_TOKEN=SEU_TOKEN_SANDBOX
JWT_SECRET=SUA_CHAVE_HEXADECIMAL_DE_64_CARACTERES
```

Nunca utilize credenciais de produção.

### 3. Iniciar a aplicação

```bash
docker compose up -d --build
```

O Docker Compose é responsável por:

1. Inicializar o PostgreSQL.
2. Aguardar a disponibilidade do banco.
3. Executar as migrations.
4. Executar o seed inicial.
5. Inicializar o backend.
6. Inicializar o frontend com Nginx.

### Catálogo inicial

Na primeira inicialização, o seed cadastra automaticamente:

- 6 categorias.
- 20 jogos demonstrativos.
- 50 unidades de estoque por jogo.
- 4 jogos em destaque.
- Gateway Juntos Se Faz.

As capas e os banners padrão estão localizados em
`frontend/public/images/games/` e são incorporados
ao build do frontend.

Não é necessário baixar imagens manualmente ou cadastrar
produtos pelo painel administrativo para utilizar a loja.

Novas imagens enviadas pelo administrador são armazenadas
separadamente em um volume persistente.

A execução posterior do seed preserva as alterações
administrativas realizadas nos jogos existentes.

### 4. Acessar a aplicação

| Serviço | Endereço |
|---|---|
| Loja | http://localhost:8080 |
| Health check do frontend | http://localhost:8080/health |
| Health check da API | http://localhost:8080/api/health |
| Swagger | http://localhost:8080/api/docs/ |
| OpenAPI JSON | http://localhost:8080/api/docs/openapi.json |

### Comandos úteis

```bash
# Consultar serviços
docker compose ps

# Acompanhar logs
docker compose logs -f backend

# Encerrar os serviços preservando os dados
docker compose down
```

> O comando `docker compose down -v` remove os volumes,
> incluindo os dados persistidos no PostgreSQL e as imagens enviadas.

Os volumes `postgres_data` e `game_uploads` armazenam, respectivamente,
os dados do banco e as imagens enviadas pelo painel administrativo.
O volume de imagens é montado em `/app/uploads` no backend.

## Execução local

### Pré-requisitos

- Node.js 24.
- npm.
- Docker e Docker Compose.
- Git.
- OpenSSL para geração da chave JWT.

Caso utilize NVM:

```bash
nvm install
nvm use
```

### Banco de dados

Na raiz do projeto:

```bash
docker compose up -d postgres
```

### Backend

```bash
cd backend

cp .env.example .env

npm ci
```

Configure o token sandbox e a chave JWT no arquivo `.env`.

```bash
npm run db:generate
npm run db:deploy
npm run db:seed
npm run dev
```

API disponível em:

http://localhost:3000

Documentação Swagger:

http://localhost:3000/docs/

### Frontend

Em outro terminal, na raiz do projeto:

```bash
cd frontend

cp .env.example .env

npm ci

npm run dev
```

Aplicação disponível em:

http://localhost:5173

## Variáveis de ambiente

### Backend

Arquivo: `backend/.env`

| Variável | Finalidade |
|---|---|
| NODE_ENV | Ambiente de execução |
| PORT | Porta HTTP |
| FRONTEND_URL | Origem autorizada pelo CORS |
| DATABASE_URL | Conexão PostgreSQL |
| JUNTOS_SE_FAZ_API_TOKEN | Token do gateway sandbox |
| JUNTOS_SE_FAZ_BASE_URL | URL base da API externa |
| JUNTOS_SE_FAZ_TIMEOUT_MS | Timeout das chamadas externas |
| JWT_SECRET | Chave de assinatura JWT |
| JWT_EXPIRES_IN_SECONDS | Tempo de expiração do token |

A URL base e o timeout do gateway possuem valores padrão
definidos na aplicação.

A chave JWT deve possuir 64 caracteres hexadecimais.

O token sandbox deve ser preenchido para utilizar o fluxo
completo de pagamentos.

### Frontend

Arquivo: `frontend/.env`

| Variável | Finalidade |
|---|---|
| VITE_API_URL | URL base da API |

Em desenvolvimento:

```env
VITE_API_URL=http://localhost:3000
```

No ambiente Docker, o frontend utiliza `/api` e o Nginx
encaminha as requisições ao backend.

Nenhuma credencial privada deve ser incluída em variáveis
com prefixo `VITE_`, pois são disponibilizadas ao navegador.

## Painel administrativo

O cadastro público cria exclusivamente contas CUSTOMER.

Para criar uma conta administrativa:

1. Cadastre um usuário normalmente pela aplicação.
2. Execute o script de promoção de usuário.
3. Encerre a sessão e realize o login novamente.

### Ambiente local

```bash
cd backend

npm run admin:create -- admin@example.com
```

### Ambiente Docker

Na raiz do projeto:

```bash
docker compose run --rm --no-deps migration \
  npm run admin:create -- admin@example.com
```

Substitua o e-mail pelo endereço da conta cadastrada.

O painel administrativo estará disponível em `/admin`
para usuários com o perfil ADMIN.

Não existem credenciais administrativas padrão incluídas
no repositório.

### Gerenciamento de gateways

A aba **Gateways** permite consultar, ativar e desativar
os provedores implementados.

### Gerenciamento de jogos

Na aba **Jogos**, o administrador pode:

1. Cadastrar jogos com título, descrição, preço, categoria,
   desenvolvedora, publicadora e data de lançamento.
2. Enviar capa e banner e escolher a cor de destaque.
3. Definir estoque inicial, visibilidade e destaque no catálogo.
4. Editar informações, consultar e atualizar o estoque.
5. Desativar ou reativar jogos sem excluir o histórico de compras.

O slug é gerado no cadastro e permanece imutável. O estoque
não pode ser reduzido abaixo da quantidade reservada.

### Upload de imagens

- Formatos aceitos: JPEG, PNG e WebP.
- Tamanho máximo: 5 MiB por arquivo.
- Limite de entrada: 25 milhões de pixels.
- Capas: até 600 × 900 pixels.
- Banners: até 1920 × 1080 pixels.
- Conversão para WebP, preservando proporções e sem ampliar imagens menores.
- Nomes gerados por UUID e armazenamento local em `backend/uploads/games`
  na execução local ou em volume persistente no Docker.

O endpoint de upload retorna um caminho `/uploads/games/...`,
utilizado no cadastro ou na edição do jogo. As imagens são públicas,
mas o envio exige perfil ADMIN.

## Documentação da API

A API possui documentação interativa utilizando Swagger
e OpenAPI 3.1.

### Acessar a documentação

| Ambiente | Swagger UI | OpenAPI JSON |
|---|---|---|
| Docker | [Swagger UI](http://localhost:8080/api/docs/) | [OpenAPI JSON](http://localhost:8080/api/docs/openapi.json) |
| Desenvolvimento local | [Swagger UI](http://localhost:3000/docs/) | [OpenAPI JSON](http://localhost:3000/docs/openapi.json) |

A interface Swagger permite consultar e testar os endpoints
da API diretamente pelo navegador, incluindo operações
autenticadas utilizando o token JWT.

São documentadas 25 operações HTTP, distribuídas em 21 rotas,
com 39 schemas e nenhuma referência de schema ausente na
verificação estrutural realizada durante o desenvolvimento.

### Principais endpoints

| Método | Endpoint | Acesso |
|---|---|---|
| GET | `/health` | Público |
| POST | `/auth/register` | Público |
| POST | `/auth/login` | Público |
| GET | `/auth/me` | Autenticado |
| GET | `/games` | Público |
| GET | `/games/:slug` | Público |
| GET | `/categories` | Público |
| POST | `/orders` | Autenticado |
| GET | `/orders` | Autenticado |
| GET | `/orders/:id` | Proprietário |
| POST | `/orders/:id/payments` | Proprietário |
| GET | `/payments/:id` | Proprietário |
| POST | `/payments/:id/simulate` | Proprietário |
| GET | `/payments/:id/gateway-status` | Proprietário |
| GET | `/payment-gateways` | Autenticado |
| GET | `/library` | Autenticado |
| GET | `/admin/payment-gateways` | Administrador |
| PATCH | `/admin/payment-gateways/:id` | Administrador |
| GET | `/admin/games` | Administrador |
| POST | `/admin/games` | Administrador |
| GET | `/admin/games/:id` | Administrador |
| PATCH | `/admin/games/:id` | Administrador |
| DELETE | `/admin/games/:id` | Administrador |
| PATCH | `/admin/games/:id/stock` | Administrador |
| POST | `/admin/images/:type` | Administrador |

O upload utiliza `multipart/form-data`, com o campo `image` e
`:type` igual a `cover` ou `banner`. Os demais endpoints de
escrita utilizam JSON. As imagens processadas são servidas
publicamente em `/uploads/games/`.

### Autenticação

Endpoints protegidos utilizam:

```http
Authorization: Bearer SEU_ACCESS_TOKEN
```

### Formato de erros

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request data"
  }
}
```

Erros de validação também podem apresentar detalhes
sobre os campos inválidos.

## Testes automatizados

O projeto possui testes unitários, de integração,
componentes e regressão.

### Resultados registrados

| Suíte | Arquivos | Testes aprovados |
|---|---:|---:|
| Backend | 24 | 444 |
| Frontend | 33 | 479 |
| Total | 57 | 923 |

### Backend

Instale as dependências:

```bash
cd backend
npm ci
cd ..
```

Execute a suíte utilizando o banco exclusivo de testes:

```bash
bash scripts/test-backend.sh
```

O script é responsável por:

- Inicializar um PostgreSQL temporário.
- Configurar variáveis exclusivas de testes.
- Gerar o Prisma Client.
- Executar migrations e seeds.
- Executar os testes automatizados.
- Verificar a tipagem TypeScript do backend.
- Remover o ambiente temporário ao finalizar.

O banco de testes utiliza a porta 5433 e não depende
do banco de desenvolvimento.

As chamadas ao gateway são simuladas nos testes
automatizados, evitando dependência de serviços externos.

### Frontend

```bash
cd frontend

npm ci
npm test
npm run lint
npm run build
```

### Cenários cobertos

- Validação de schemas.
- Hash e verificação de senhas.
- Geração e validação de JWT.
- Autenticação e autorização.
- Catálogo e categorias.
- Criação e consulta de pedidos.
- Integração com gateways.
- Idempotência.
- Concorrência de pagamentos.
- Aprovação, recusa e cancelamento.
- Proteção contra acesso a pagamentos de terceiros.
- Prevenção de compras duplicadas.
- Liberação de jogos.
- Biblioteca e histórico.
- Administração de gateways.
- Cadastro, edição e desativação de jogos.
- Validação e processamento de imagens.
- Reserva, consumo e liberação de estoque.
- Concorrência pela última unidade e rollback de reservas.
- Formulários administrativos e atualização de estoque.
- Revalidação de disponibilidade no carrinho.
- Formulários e componentes React.
- Recuperação visual de falhas de renderização.

## Integração contínua

O projeto possui um workflow GitHub Actions localizado em:

`.github/workflows/ci.yml`

O workflow é configurado para execução em pushes e pull
requests direcionados à branch main, além de permitir
execução manual.

### Backend

- Instalação reproduzível com npm ci.
- Inicialização do banco temporário.
- Testes automatizados.
- Verificação de tipos.
- Build.

### Frontend

- Instalação reproduzível com npm ci.
- ESLint.
- Testes automatizados.
- Build de produção.

Não são necessárias credenciais reais do gateway para
executar as suítes automatizadas.

## Segurança

As principais medidas implementadas incluem:

### Autenticação e autorização

- Hash de senhas com Argon2id.
- Tokens JWT com expiração.
- Validação de assinatura, emissor e destinatário.
- Controle de acesso baseado em papéis.
- Verificação de propriedade de pedidos e pagamentos.
- Rate limiting nos endpoints de autenticação.

### Proteção de dados

- Validação de entradas com Zod.
- Credenciais armazenadas em variáveis de ambiente.
- Arquivos .env excluídos do versionamento.
- Respostas sem exposição de hashes de senhas.
- Tratamento centralizado de erros.
- Limitação do tamanho de requisições.

### Segurança financeira

- Preços determinados exclusivamente pelo backend.
- Valores monetários armazenados em centavos.
- Controle de idempotência.
- Transações serializáveis.
- Validação das respostas do gateway.
- Controle das transições de status.
- Atualização atômica de pedidos, pagamentos, estoque e biblioteca.
- Restrições de integridade dos contadores de estoque.
- Restrição das operações ao ambiente sandbox.

### Segurança de uploads

- Autenticação e autorização administrativa.
- Rate limiting específico para uploads.
- Limites de tamanho e quantidade de pixels.
- Validação do conteúdo e rejeição de imagens animadas.
- Conversão para WebP e nomes de arquivos gerados pelo backend.
- Restrição dos caminhos de imagens aceitos no catálogo.

### Infraestrutura

- Headers de segurança com Helmet e Nginx.
- Content Security Policy.
- Permissions Policy.
- Configuração de CORS.
- Containers da aplicação executados sem privilégios de root.
- Banco de desenvolvimento exposto apenas localmente.
- Ambiente de testes isolado.

### Dependências

As auditorias npm realizadas durante o desenvolvimento
não identificaram vulnerabilidades conhecidas após
as correções aplicadas.

Foi utilizado um override temporário da dependência
transitiva `effect`, associada ao Prisma, para corrigir
uma vulnerabilidade sem realizar downgrade do ORM.

O override deverá ser reavaliado quando a dependência
principal disponibilizar uma correção equivalente.

## Limitações conhecidas

O GameVault foi desenvolvido como aplicação demonstrativa
e não como uma plataforma financeira pronta para produção.

- Nenhuma transação financeira real é realizada.
- O código PIX gerado é fictício e não deve ser pago.
- O sandbox externo possui comportamento stateless.
- A idempotência é controlada localmente pela aplicação.
- A chave de idempotência do frontend não é persistida
  após o recarregamento da página.
- Falhas externas com resultado incerto podem manter
  pagamentos em PROCESSING.
- Não existe reconciliação automática de pagamentos.
- Reservas de pagamentos abandonados ou com resultado incerto
  não possuem expiração automática; podem manter estoque indisponível.
- Imagens enviadas e não utilizadas ou substituídas não possuem
  limpeza automática de arquivos órfãos.
- Os caminhos de imagens são validados, mas a existência física
  do arquivo não é verificada no cadastro ou na edição.
- O filtro administrativo por disponibilidade utiliza IDs intermediários,
  abordagem adequada ao catálogo demonstrativo, mas que requer revisão
  para catálogos de grande escala.
- O armazenamento de imagens é local; não há armazenamento distribuído.
- Não foram implementados webhooks de confirmação.
- Não existe atomicidade distribuída entre o gateway
  externo e o PostgreSQL.
- O rate limiting utiliza armazenamento em memória.
- A autenticação não possui refresh tokens ou revogação
  centralizada de sessões.
- Novos gateways exigem implementação de adaptadores.
- A biblioteca representa licenças digitais fictícias.
- Não são disponibilizados arquivos reais de jogos.
- A interface utiliza imagens de fallback quando um arquivo
  de capa ou banner está indisponível.
- As imagens e marcas de terceiros pertencem aos seus
  respectivos titulares. A atribuição não implica autorização
  de redistribuição; as permissões devem ser verificadas antes
  da publicação dos arquivos.
- A configuração Docker fornecida é destinada à
  demonstração local, não a uma implantação pública
  de produção.

## Utilização de inteligência artificial

A ferramenta ChatGPT (OpenAI) foi utilizada como apoio
durante o desenvolvimento deste projeto.

Sua utilização incluiu:

- Planejamento arquitetural.
- Seleção de tecnologias.
- Sugestões e geração de trechos de código.
- Implementação de funcionalidades.
- Revisão de segurança.
- Diagnóstico e resolução de problemas.
- Elaboração de testes automatizados.
- Configuração de infraestrutura.
- Elaboração da documentação técnica.
- Automatização da obtenção, padronização e compressão
  das imagens do catálogo.

O desenvolvedor participou das decisões técnicas,
implementou e revisou os códigos sugeridos, executou
os testes automatizados e realizou validações manuais
da aplicação e da integração com o gateway.

O registro detalhado das atividades auxiliadas por IA,
das funcionalidades desenvolvidas e das respectivas
validações humanas está disponível em:

[Registro de utilização de Inteligência Artificial](docs/ai-usage.md)

## Autor

Desenvolvido por Kauan P. Silva.

GitHub: https://github.com/KauanPSilva

---

GameVault — Projeto demonstrativo de desenvolvimento
full stack e integração modular de pagamentos.
