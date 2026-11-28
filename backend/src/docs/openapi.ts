import { openApiSchemas } from './openapi.schemas.js';
import { openApiPaths } from './openapi.paths.js';



export const openApiDocument = {
  openapi: '3.1.0',

  info: {
    title: 'GameVault API',

    version: '0.1.0',

    description: `
API REST da plataforma GameVault, uma loja demonstrativa
de jogos digitais.

## Funcionalidades

- Autenticação e gerenciamento de contas.
- Catálogo de jogos e categorias.
- Criação e gerenciamento de pedidos.
- Integração com gateway de pagamento.
- Simulação de pagamentos via PIX.
- Biblioteca de jogos adquiridos.
- Gerenciamento administrativo de gateways.
- Gerenciamento administrativo do catálogo de jogos.
- Controle de estoque e disponibilidade.
- Reserva transacional de estoque durante pagamentos.
- Upload e processamento de capas e banners.
- Desativação e reativação de jogos.

## Ambiente de pagamentos

Todas as transações são realizadas exclusivamente
em ambiente sandbox, sem movimentação financeira real.

## Valores monetários

Todos os valores monetários retornados pela API
são representados em centavos de real (BRL).

Exemplo: 14990 representa R$ 149,90.

## Controle de estoque

O estoque disponível corresponde ao estoque total
menos as unidades reservadas.

Estados de disponibilidade:

- available: mais de 5 unidades disponíveis.
- low: entre 1 e 5 unidades disponíveis.
- out: nenhuma unidade disponível.

A criação de um pagamento reserva as unidades.
A aprovação consome a reserva.
A recusa ou o cancelamento libera a reserva.

Em caso de resultado incerto na comunicação com
o gateway, a reserva é preservada por segurança.

Não há expiração automática de reservas ou
reconciliação automática de pagamentos nesta versão.

## Administração

Os endpoints administrativos exigem autenticação
e a função ADMIN.

As imagens enviadas são processadas e convertidas
para WebP, com armazenamento persistente por volume
Docker quando executado via Docker Compose.

## Autenticação

Os endpoints protegidos utilizam JWT Bearer Token.
Utilize o endpoint de login para obter seu token
e informe-o através do botão Authorize.
    `,

    contact: {
      name: 'GameVault',
      url: 'https://github.com/KauanPSilva/gamevault',
    },
  },

  servers: [
        {
            url: '../',
            description: 'GameVault API',
        },
    ],

  tags: [
    {
      name: 'Health',
      description: 'Disponibilidade da API',
    },
    {
      name: 'Auth',
      description: 'Autenticação e contas de usuários',
    },
    {
      name: 'Games',
      description: 'Catálogo de jogos',
    },
    {
      name: 'Categories',
      description: 'Categorias de jogos',
    },
    {
      name: 'Orders',
      description: 'Gerenciamento de pedidos',
    },
    {
      name: 'Payments',
      description: 'Pagamentos e operações sandbox',
    },
    {
      name: 'Payment Gateways',
      description: 'Gateways de pagamento disponíveis',
    },
    {
      name: 'Library',
      description: 'Biblioteca de jogos adquiridos',
    },
    {
      name: 'Admin',
      description:
        'Gerenciamento de gateways, jogos, estoque e imagens',
    },
  ],

  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },

    schemas: {
      ...openApiSchemas,

      ErrorResponse: {
        type: 'object',
        required: ['error'],
        properties: {
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: {
                type: 'string',
                example: 'VALIDATION_ERROR',
              },
              message: {
                type: 'string',
                example: 'Invalid request data',
              },
              details: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    field: {
                      type: 'string',
                    },
                    message: {
                      type: 'string',
                    },
                  },
                },
              },
            },
          },
        },
      },

      Pagination: {
        type: 'object',
        required: [
          'page',
          'limit',
          'total',
          'totalPages',
          'hasNextPage',
          'hasPreviousPage',
        ],
        properties: {
          page: {
            type: 'integer',
            example: 1,
          },
          limit: {
            type: 'integer',
            example: 12,
          },
          total: {
            type: 'integer',
            example: 20,
          },
          totalPages: {
            type: 'integer',
            example: 2,
          },
          hasNextPage: {
            type: 'boolean',
            example: true,
          },
          hasPreviousPage: {
            type: 'boolean',
            example: false,
          },
        },
      },
    },
  },

  paths: openApiPaths,
};