function schemaRef(name: string) {
  return {
    $ref: `#/components/schemas/${name}`,
  };
}

function response(
  description: string,
  schema: string,
) {
  return {
    description,
    content: {
      'application/json': {
        schema: schemaRef(schema),
      },
    },
  };
}

function requestBody(
  schema: string,
  example: Record<string, unknown>,
) {
  return {
    required: true,
    content: {
      'application/json': {
        schema: schemaRef(schema),
        example,
      },
    },
  };
}

const authenticated = [
  {
    bearerAuth: [],
  },
];

const idParameter = {
  name: 'id',
  in: 'path',
  required: true,
  description: 'Identificador UUID do recurso.',
  schema: {
    type: 'string',
    format: 'uuid',
  },
};

function paginationParameters(defaultLimit: number) {
  return [
    {
      name: 'page',
      in: 'query',
      schema: {
        type: 'integer',
        minimum: 1,
        maximum: 10000,
        default: 1,
      },
    },
    {
      name: 'limit',
      in: 'query',
      schema: {
        type: 'integer',
        minimum: 1,
        maximum: 50,
        default: defaultLimit,
      },
    },
  ];
}

const errors = {
  400: response(
    'Dados inválidos ou operação indisponível.',
    'ErrorResponse',
  ),
  401: response(
    'Autenticação necessária ou credenciais inválidas.',
    'ErrorResponse',
  ),
  403: response(
    'Permissão insuficiente.',
    'ErrorResponse',
  ),
  404: response(
    'Recurso não encontrado.',
    'ErrorResponse',
  ),
  409: response(
    'Conflito com o estado atual do recurso.',
    'ErrorResponse',
  ),
  413: response(
    'Arquivo excede o tamanho máximo permitido.',
    'ErrorResponse',
  ),
  429: response(
    'Limite de requisições excedido.',
    'ErrorResponse',
  ),
  500: response(
    'Erro interno da aplicação.',
    'ErrorResponse',
  ),
  502: response(
    'Falha na comunicação com o gateway.',
    'ErrorResponse',
  ),
  503: response(
    'Gateway temporariamente indisponível.',
    'ErrorResponse',
  ),
  504: response(
    'Tempo limite de comunicação com o gateway.',
    'ErrorResponse',
  ),
};

const gatewayErrors = {
  502: errors[502],
  503: errors[503],
  504: errors[504],
};

export const openApiPaths = {
  '/health': {
    get: {
      tags: ['Health'],
      summary: 'Verificar disponibilidade da API',
      operationId: 'getHealth',
      responses: {
        200: {
          description: 'API disponível.',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status', 'service'],
                properties: {
                  status: {
                    type: 'string',
                    example: 'ok',
                  },
                  service: {
                    type: 'string',
                    example: 'gamevault-api',
                  },
                },
              },
            },
          },
        },
      },
    },
  },

  '/auth/register': {
    post: {
      tags: ['Auth'],
      summary: 'Cadastrar uma conta',
      operationId: 'registerUser',
      description:
        'Cria uma conta com a função CUSTOMER.',
      requestBody: requestBody('RegisterInput', {
        name: 'GameVault Player',
        email: 'player@example.com',
        password: 'GameVault123',
      }),
      responses: {
        201: response(
          'Conta criada.',
          'AuthResponse',
        ),
        400: errors[400],
        409: errors[409],
        429: errors[429],
        500: errors[500],
      },
    },
  },

  '/auth/login': {
    post: {
      tags: ['Auth'],
      summary: 'Autenticar usuário',
      operationId: 'loginUser',
      requestBody: requestBody('LoginInput', {
        email: 'player@example.com',
        password: 'GameVault123',
      }),
      responses: {
        200: response(
          'Autenticação realizada.',
          'AuthResponse',
        ),
        400: errors[400],
        401: errors[401],
        429: errors[429],
        500: errors[500],
      },
    },
  },

  '/auth/me': {
    get: {
      tags: ['Auth'],
      summary: 'Consultar perfil autenticado',
      operationId: 'getProfile',
      security: authenticated,
      responses: {
        200: response(
          'Perfil do usuário.',
          'ProfileResponse',
        ),
        401: errors[401],
        404: errors[404],
        500: errors[500],
      },
    },
  },

  '/games': {
    get: {
      tags: ['Games'],
      summary: 'Listar jogos do catálogo',
      operationId: 'listGames',
      parameters: [
        {
          name: 'search',
          in: 'query',
          description: 'Busca textual.',
          schema: {
            type: 'string',
            minLength: 1,
            maxLength: 100,
          },
        },
        {
          name: 'category',
          in: 'query',
          description: 'Slug da categoria.',
          schema: {
            type: 'string',
            minLength: 1,
            maxLength: 100,
            pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$',
            example: 'action',
          },
        },
        {
          name: 'featured',
          in: 'query',
          description: 'Filtrar jogos em destaque.',
          schema: {
            type: 'string',
            enum: ['true', 'false'],
          },
        },
        {
          name: 'sort',
          in: 'query',
          schema: {
            type: 'string',
            enum: [
              'title_asc',
              'title_desc',
              'price_asc',
              'price_desc',
              'newest',
            ],
            default: 'newest',
          },
        },
        ...paginationParameters(12),
      ],
      responses: {
        200: response(
          'Catálogo paginado.',
          'GamesResponse',
        ),
        400: errors[400],
        500: errors[500],
      },
    },
  },

  '/games/{slug}': {
    get: {
      tags: ['Games'],
      summary: 'Consultar detalhes de um jogo',
      operationId: 'getGameBySlug',
      parameters: [
        {
          name: 'slug',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
            minLength: 1,
            maxLength: 150,
            pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$',
            example: 'cyberpunk-2077',
          },
        },
      ],
      responses: {
        200: response(
          'Detalhes do jogo.',
          'GameResponse',
        ),
        400: errors[400],
        404: errors[404],
        500: errors[500],
      },
    },
  },

  '/categories': {
    get: {
      tags: ['Categories'],
      summary: 'Listar categorias',
      operationId: 'listCategories',
      responses: {
        200: response(
          'Categorias disponíveis.',
          'CategoriesResponse',
        ),
        500: errors[500],
      },
    },
  },

  '/orders': {
    get: {
      tags: ['Orders'],
      summary: 'Listar pedidos do usuário',
      operationId: 'listOrders',
      security: authenticated,
      parameters: paginationParameters(10),
      responses: {
        200: response(
          'Histórico paginado de pedidos.',
          'OrdersResponse',
        ),
        400: errors[400],
        401: errors[401],
        500: errors[500],
      },
    },

    post: {
      tags: ['Orders'],
      summary: 'Criar pedido',
      operationId: 'createOrder',
      security: authenticated,
      description:
        'O valor total é calculado pelo backend. ' +
        'O cliente informa somente os IDs dos jogos.',
      requestBody: requestBody('CreateOrderInput', {
        gameIds: [
          '550e8400-e29b-41d4-a716-446655440000',
        ],
      }),
      responses: {
        201: response(
          'Pedido criado.',
          'OrderResponse',
        ),
        400: errors[400],
        401: errors[401],
        409: errors[409],
        500: errors[500],
      },
    },
  },

  '/orders/{id}': {
    get: {
      tags: ['Orders'],
      summary: 'Consultar pedido',
      operationId: 'getOrderById',
      security: authenticated,
      parameters: [idParameter],
      description:
        'Somente pedidos pertencentes ao usuário autenticado.',
      responses: {
        200: response(
          'Detalhes do pedido.',
          'OrderResponse',
        ),
        400: errors[400],
        401: errors[401],
        404: errors[404],
        500: errors[500],
      },
    },
  },

  '/orders/{id}/payments': {
    post: {
      tags: ['Payments'],
      summary: 'Criar pagamento PIX sandbox',
      operationId: 'createPayment',
      security: authenticated,
      parameters: [idParameter],
      description:
        'Cria um pagamento simulado para um pedido pendente. ' +
        'Reserva uma unidade de estoque de cada jogo antes de comunicar o gateway. ' +
        'A reserva é realizada de forma transacional para evitar vendas acima do estoque. ' +
        'Utilize uma chave UUID de idempotência por operação. ' +
        'Repetições com a mesma chave e os mesmos dados ' +
        'podem retornar o pagamento existente sem duplicar reservas. ' +
        'Falhas definitivas liberam o estoque. ' +
        'Resultados incertos preservam a reserva por segurança.',
      requestBody: requestBody('CreatePaymentInput', {
        gatewayCode: 'juntos-se-faz',
        method: 'pix',
        idempotencyKey:
          '550e8400-e29b-41d4-a716-446655440001',
      }),
      responses: {
        200: response(
          'Pagamento existente retornado por idempotência.',
          'PaymentResponse',
        ),
        201: response(
          'Pagamento sandbox criado.',
          'PaymentResponse',
        ),
        400: errors[400],
        401: errors[401],
        404: errors[404],
        409: errors[409],
        500: errors[500],
        ...gatewayErrors,
      },
    },
  },

  '/payments/{id}': {
    get: {
      tags: ['Payments'],
      summary: 'Consultar pagamento',
      operationId: 'getPaymentById',
      security: authenticated,
      parameters: [idParameter],
      description:
        'Retorna o estado persistido no banco de dados local.',
      responses: {
        200: response(
          'Detalhes do pagamento.',
          'PaymentResponse',
        ),
        400: errors[400],
        401: errors[401],
        404: errors[404],
        500: errors[500],
      },
    },
  },

  '/payments/{id}/simulate': {
    post: {
      tags: ['Payments'],
      summary: 'Simular resultado do pagamento',
      operationId: 'simulatePayment',
      security: authenticated,
      parameters: [idParameter],
      description:
        'Permite aprovar, recusar ou cancelar pagamentos sandbox. ' +
        'A aprovação consome o estoque reservado, atualiza o pedido ' +
        'e libera os jogos na biblioteca do usuário de forma transacional. ' +
        'A recusa ou o cancelamento libera as unidades reservadas. ' +
        'Operações repetidas não devem consumir ou liberar estoque novamente.',
      requestBody: requestBody(
        'SimulatePaymentInput',
        {
          action: 'approve',
        },
      ),
      responses: {
        200: response(
          'Resultado da simulação.',
          'PaymentResponse',
        ),
        400: errors[400],
        401: errors[401],
        404: errors[404],
        409: errors[409],
        500: errors[500],
        ...gatewayErrors,
      },
    },
  },

  '/payments/{id}/gateway-status': {
    get: {
      tags: ['Payments'],
      summary: 'Consultar status no gateway externo',
      operationId: 'getGatewayPaymentStatus',
      security: authenticated,
      parameters: [idParameter],
      description:
        'Consulta diretamente o gateway sandbox. ' +
        'O ambiente externo é stateless e pode retornar ' +
        'um estado diferente do banco local. ' +
        'Esta consulta não altera o pagamento persistido.',
      responses: {
        200: response(
          'Comparação entre estado local e externo.',
          'GatewayStatusResponse',
        ),
        400: errors[400],
        401: errors[401],
        404: errors[404],
        409: errors[409],
        500: errors[500],
        ...gatewayErrors,
      },
    },
  },

  '/payment-gateways': {
    get: {
      tags: ['Payment Gateways'],
      summary: 'Listar gateways ativos',
      operationId: 'listPaymentGateways',
      security: authenticated,
      responses: {
        200: response(
          'Gateways disponíveis para checkout.',
          'PaymentGatewaysResponse',
        ),
        401: errors[401],
        500: errors[500],
      },
    },
  },

  '/library': {
    get: {
      tags: ['Library'],
      summary: 'Consultar biblioteca do usuário',
      operationId: 'getLibrary',
      security: authenticated,
      responses: {
        200: response(
          'Jogos adquiridos pelo usuário.',
          'LibraryResponse',
        ),
        401: errors[401],
        500: errors[500],
      },
    },
  },

  '/admin/payment-gateways': {
    get: {
      tags: ['Admin'],
      summary: 'Listar gateways administrativos',
      operationId: 'listAdminGateways',
      security: authenticated,
      description:
        'Exclusivo para usuários com a função ADMIN.',
      responses: {
        200: response(
          'Gateways cadastrados.',
          'AdminGatewaysResponse',
        ),
        401: errors[401],
        403: errors[403],
        500: errors[500],
      },
    },
  },

  '/admin/payment-gateways/{id}': {
    patch: {
      tags: ['Admin'],
      summary: 'Ativar ou desativar gateway',
      operationId: 'updateGatewayStatus',
      security: authenticated,
      parameters: [idParameter],
      description:
        'Exclusivo para administradores. ' +
        'Gateways sem implementação não podem ser ativados.',
      requestBody: requestBody(
        'UpdateGatewayStatusInput',
        {
          isActive: true,
        },
      ),
      responses: {
        200: response(
          'Gateway atualizado.',
          'AdminGatewayResponse',
        ),
        400: errors[400],
        401: errors[401],
        403: errors[403],
        404: errors[404],
        500: errors[500],
      },
    },
  },
  '/admin/games': {
    get: {
      tags: ['Admin'],
      summary: 'Listar jogos administrativos',
      operationId: 'listAdminGames',
      security: authenticated,
      description:
        'Exclusivo para administradores. ' +
        'Inclui jogos ativos e inativos, estoque total, ' +
        'reservado e disponível.',
      parameters: [
        {
          name: 'search',
          in: 'query',
          description:
            'Busca por título, desenvolvedora ou publicadora.',
          schema: {
            type: 'string',
            maxLength: 150,
          },
        },
        {
          name: 'categoryId',
          in: 'query',
          schema: {
            type: 'string',
            format: 'uuid',
          },
        },
        {
          name: 'status',
          in: 'query',
          schema: {
            type: 'string',
            enum: [
              'all',
              'active',
              'inactive',
            ],
            default: 'all',
          },
        },
        {
          name: 'stockStatus',
          in: 'query',
          schema: {
            type: 'string',
            enum: [
              'all',
              'available',
              'low',
              'out',
            ],
            default: 'all',
          },
        },
        ...paginationParameters(10),
      ],
      responses: {
        200: response(
          'Catálogo administrativo paginado.',
          'AdminGamesResponse',
        ),
        400: errors[400],
        401: errors[401],
        403: errors[403],
        500: errors[500],
      },
    },

    post: {
      tags: ['Admin'],
      summary: 'Cadastrar jogo',
      operationId: 'createAdminGame',
      security: authenticated,
      description:
        'Cadastra um jogo com estoque inicial. ' +
        'O slug é gerado automaticamente a partir do título. ' +
        'As imagens devem utilizar caminhos locais. ' +
        'O estoque reservado começa em zero.',
      requestBody: requestBody(
        'CreateAdminGameInput',
        {
          title: 'GameVault Adventure',
          description:
            'Um jogo demonstrativo de aventura.',
          price: 14990,
          categoryId:
            '550e8400-e29b-41d4-a716-446655440000',
          developer: 'GameVault Studio',
          publisher: 'GameVault',
          releaseDate: '2026-11-28',
          imageUrl:
            '/uploads/games/example-cover.webp',
          bannerUrl:
            '/uploads/games/example-banner.webp',
          accentColor: '#22D3EE',
          isFeatured: false,
          isActive: true,
          stock: 50,
        },
      ),
      responses: {
        201: response(
          'Jogo cadastrado.',
          'AdminGameResponse',
        ),
        400: errors[400],
        401: errors[401],
        403: errors[403],
        404: errors[404],
        409: errors[409],
        500: errors[500],
      },
    },
  },

  '/admin/games/{id}': {
    get: {
      tags: ['Admin'],
      summary: 'Consultar jogo administrativo',
      operationId: 'getAdminGame',
      security: authenticated,
      parameters: [idParameter],
      description:
        'Consulta todos os dados administrativos de um jogo, ' +
        'inclusive quando estiver inativo.',
      responses: {
        200: response(
          'Detalhes administrativos do jogo.',
          'AdminGameResponse',
        ),
        400: errors[400],
        401: errors[401],
        403: errors[403],
        404: errors[404],
        500: errors[500],
      },
    },

    patch: {
      tags: ['Admin'],
      summary: 'Editar ou reativar jogo',
      operationId: 'updateAdminGame',
      security: authenticated,
      parameters: [idParameter],
      description:
        'Atualiza parcialmente os dados de um jogo. ' +
        'O slug permanece imutável. ' +
        'Alterações de estoque devem utilizar o endpoint específico. ' +
        'Informe isActive como true para reativar um jogo.',
      requestBody: requestBody(
        'UpdateAdminGameInput',
        {
          title: 'GameVault Adventure II',
          price: 19990,
          accentColor: '#A855F7',
          isFeatured: true,
          isActive: true,
        },
      ),
      responses: {
        200: response(
          'Jogo atualizado.',
          'AdminGameResponse',
        ),
        400: errors[400],
        401: errors[401],
        403: errors[403],
        404: errors[404],
        409: errors[409],
        500: errors[500],
      },
    },

    delete: {
      tags: ['Admin'],
      summary: 'Desativar jogo',
      operationId: 'deactivateAdminGame',
      security: authenticated,
      parameters: [idParameter],
      description:
        'Realiza uma exclusão lógica do jogo. ' +
        'Remove o jogo do catálogo público sem apagar ' +
        'pedidos, pagamentos ou registros de aquisição.',
      responses: {
        200: response(
          'Jogo desativado.',
          'AdminGameResponse',
        ),
        400: errors[400],
        401: errors[401],
        403: errors[403],
        404: errors[404],
        500: errors[500],
      },
    },
  },

  '/admin/games/{id}/stock': {
    patch: {
      tags: ['Admin'],
      summary: 'Atualizar estoque de um jogo',
      operationId: 'updateAdminGameStock',
      security: authenticated,
      parameters: [idParameter],
      description:
        'Define uma nova quantidade total de estoque. ' +
        'O estoque total não pode ser inferior ao reservado. ' +
        'A disponibilidade é calculada pela diferença ' +
        'entre estoque total e estoque reservado.',
      requestBody: requestBody(
        'UpdateAdminGameStockInput',
        {
          stock: 100,
        },
      ),
      responses: {
        200: response(
          'Estoque atualizado.',
          'AdminGameResponse',
        ),
        400: errors[400],
        401: errors[401],
        403: errors[403],
        404: errors[404],
        409: errors[409],
        500: errors[500],
      },
    },
  },

  '/admin/images/{type}': {
    post: {
      tags: ['Admin'],
      summary: 'Enviar imagem de jogo',
      operationId: 'uploadAdminGameImage',
      security: authenticated,
      description:
        'Recebe uma imagem JPEG, PNG ou WebP de até 5 MB. ' +
        'Valida o conteúdo da imagem e converte para WebP. ' +
        'Capas são limitadas a 600 × 900 pixels e banners ' +
        'a 1920 × 1080 pixels, preservando as proporções. ' +
        'Retorna o caminho local para utilização no cadastro ' +
        'ou edição de jogos.',
      parameters: [
        {
          name: 'type',
          in: 'path',
          required: true,
          schema: {
            type: 'string',
            enum: [
              'cover',
              'banner',
            ],
          },
        },
      ],
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: schemaRef(
              'UploadGameImageInput',
            ),
          },
        },
      },
      responses: {
        201: response(
          'Imagem processada e armazenada.',
          'UploadGameImageResponse',
        ),
        400: errors[400],
        401: errors[401],
        403: errors[403],
        413: errors[413],
        429: errors[429],
        500: errors[500],
      },
    },
  },
};