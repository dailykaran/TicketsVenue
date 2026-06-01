const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'TicketsVenue API',
    version: '1.0.0',
    description: 'Local Swagger documentation for the TicketsVenue backend API.'
  },
  servers: [
    {
      url: 'http://localhost:5000',
      description: 'Local development server'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    },
    schemas: {
      AuthLoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' }
        }
      },
      AuthRegisterRequest: {
        type: 'object',
        required: ['email', 'password', 'name'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' },
          name: { type: 'string' }
        }
      },
      AuthResponse: {
        type: 'object',
        properties: {
          token: { type: 'string' },
          user: {
            type: 'object',
            properties: {
              id: { type: 'number' },
              email: { type: 'string', format: 'email' },
              name: { type: 'string' }
            }
          }
        }
      },
      Movie: {
        type: 'object',
        properties: {
          id: { type: 'number' },
          title: { type: 'string' },
          description: { type: 'string' },
          duration: { type: 'number' },
          price: { type: 'number' },
          trailerUrl: { type: 'string', format: 'uri' },
          showtimes: {
            type: 'array',
            items: { type: 'string' }
          },
          showtimeSeats: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                showtime: { type: 'string' },
                availableSeats: {
                  type: 'array',
                  items: { type: 'number' }
                },
                bookedSeats: {
                  type: 'array',
                  items: { type: 'number' }
                }
              }
            }
          }
        }
      },
      MovieCreateRequest: {
        type: 'object',
        required: ['title', 'description', 'duration', 'price', 'trailerUrl', 'showtimes'],
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          duration: { type: 'number' },
          price: { type: 'number' },
          trailerUrl: { type: 'string', format: 'uri' },
          showtimes: {
            type: 'array',
            items: { type: 'string' }
          }
        }
      },
      MovieUpdateRequest: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          duration: { type: 'number' },
          price: { type: 'number' },
          trailerUrl: { type: 'string', format: 'uri' },
          showtimes: {
            type: 'array',
            items: { type: 'string' }
          }
        }
      },
      MovieSeatsUpdateRequest: {
        type: 'object',
        required: ['seats', 'showtime'],
        properties: {
          seats: {
            type: 'array',
            items: { type: 'number' }
          },
          showtime: { type: 'string' }
        }
      },
      PaymentRequest: {
        type: 'object',
        required: ['amount', 'cardNumber', 'cardHolder', 'expiryDate', 'cvv', 'movieId', 'seats', 'showtime'],
        properties: {
          amount: { type: 'number' },
          currency: { type: 'string', example: 'inr' },
          cardNumber: { type: 'string' },
          cardHolder: { type: 'string' },
          expiryDate: { type: 'string', example: '12/25' },
          cvv: { type: 'string' },
          movieId: { type: 'number' },
          seats: {
            type: 'array',
            items: { type: 'number' }
          },
          showtime: { type: 'string' }
        }
      },
      PaymentResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          paymentId: { type: 'string' },
          amount: { type: 'number' },
          currency: { type: 'string' },
          status: { type: 'string' },
          message: { type: 'string' }
        }
      },
      HealthResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          message: { type: 'string' },
          timestamp: { type: 'string', format: 'date-time' }
        }
      }
    }
  },
  paths: {
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login with email and password',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/AuthLoginRequest' }
            }
          }
        },
        responses: {
          '200': {
            description: 'Successful login',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthResponse' }
              }
            }
          },
          '400': { description: 'Validation error' },
          '500': { description: 'Server error' }
        }
      }
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/AuthRegisterRequest' }
            }
          }
        },
        responses: {
          '201': {
            description: 'User registered successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthResponse' }
              }
            }
          },
          '400': { description: 'Validation error' },
          '500': { description: 'Server error' }
        }
      }
    },
    '/api/auth/verify': {
      get: {
        tags: ['Auth'],
        summary: 'Verify current JWT token',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Token verified successfully',
            content: {
              'application/json': {
                schema: { type: 'object' }
              }
            }
          },
          '401': { description: 'Unauthorized' },
          '500': { description: 'Server error' }
        }
      }
    },
    '/api/movies': {
      get: {
        tags: ['Movies'],
        summary: 'Retrieve all movies',
        responses: {
          '200': {
            description: 'Movie list returned successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Movie' }
                }
              }
            }
          },
          '500': { description: 'Server error' }
        }
      },
      post: {
        tags: ['Movies'],
        summary: 'Create a new movie',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/MovieCreateRequest' }
            }
          }
        },
        responses: {
          '201': {
            description: 'Movie created successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Movie' }
              }
            }
          },
          '400': { description: 'Validation error' },
          '500': { description: 'Server error' }
        }
      }
    },
    '/api/movies/{id}': {
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer' }
        }
      ],
      get: {
        tags: ['Movies'],
        summary: 'Get a specific movie by ID',
        responses: {
          '200': {
            description: 'Movie returned successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Movie' }
              }
            }
          },
          '400': { description: 'Invalid ID' },
          '404': { description: 'Movie not found' },
          '500': { description: 'Server error' }
        }
      },
      put: {
        tags: ['Movies'],
        summary: 'Update a movie by ID',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/MovieUpdateRequest' }
            }
          }
        },
        responses: {
          '200': {
            description: 'Movie updated successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Movie' }
              }
            }
          },
          '400': { description: 'Invalid input' },
          '404': { description: 'Movie not found' },
          '500': { description: 'Server error' }
        }
      },
      delete: {
        tags: ['Movies'],
        summary: 'Delete a movie by ID',
        responses: {
          '204': { description: 'Movie deleted successfully' },
          '400': { description: 'Invalid ID' },
          '404': { description: 'Movie not found' },
          '500': { description: 'Server error' }
        }
      }
    },
    '/api/movies/{id}/seats': {
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'integer' }
        }
      ],
      patch: {
        tags: ['Movies'],
        summary: 'Update seat reservations for a specific movie',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/MovieSeatsUpdateRequest' }
            }
          }
        },
        responses: {
          '200': {
            description: 'Movie seat reservations updated successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Movie' }
              }
            }
          },
          '400': { description: 'Invalid request or seat validation failed' },
          '404': { description: 'Movie not found' },
          '500': { description: 'Server error' }
        }
      }
    },
    '/api/payments/process': {
      post: {
        tags: ['Payments'],
        summary: 'Process a local payment',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PaymentRequest' }
            }
          }
        },
        responses: {
          '200': {
            description: 'Payment processed successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/PaymentResponse' }
              }
            }
          },
          '400': { description: 'Payment validation error or declined card' },
          '500': { description: 'Server error' }
        }
      }
    },
    '/api/payments/status/{paymentId}': {
      parameters: [
        {
          name: 'paymentId',
          in: 'path',
          required: true,
          schema: { type: 'string' }
        }
      ],
      get: {
        tags: ['Payments'],
        summary: 'Retrieve payment status by payment ID',
        responses: {
          '200': {
            description: 'Payment status returned successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/PaymentResponse' }
              }
            }
          },
          '400': { description: 'Payment ID is required' },
          '500': { description: 'Server error' }
        }
      }
    },
    '/api/payments/health': {
      get: {
        tags: ['Payments'],
        summary: 'Health check for the payment service',
        responses: {
          '200': {
            description: 'Payment service is healthy',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/HealthResponse' }
              }
            }
          },
          '500': { description: 'Server error' }
        }
      }
    }
  }
};

export default swaggerDocument;
