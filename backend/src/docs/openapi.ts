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

## Ambiente de pagamentos

Todas as transações são realizadas exclusivamente
em ambiente sandbox, sem movimentação financeira real.

## Valores monetários

Todos os valores monetários retornados pela API
são representados em centavos de real (BRL).

Exemplo: 14990 representa R$ 149,90.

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
      description: 'Operações administrativas',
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