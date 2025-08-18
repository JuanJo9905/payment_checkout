// src/test/mocks/handlers.ts
import { http, HttpResponse } from 'msw';

const API_BASE_URL = 'http://localhost:3001/api';

export const handlers = [
  // GET /products
  http.get(`${API_BASE_URL}/products`, () => {
    return HttpResponse.json({
      success: true,
      data: [
        {
          id: '1',
          name: 'Test Product 1',
          description: 'A great test product',
          price: 29990,
          stock: 10,
          image: 'https://via.placeholder.com/300',
          category: 'electronics',
        },
        {
          id: '2',
          name: 'Test Product 2',
          description: 'Another test product',
          price: 49990,
          stock: 5,
          image: 'https://via.placeholder.com/300',
          category: 'electronics',
        },
      ],
    });
  }),

  // GET /products/:id
  http.get(`${API_BASE_URL}/products/:id`, ({ params }) => {
    const { id } = params;
    
    const products = {
      '1': {
        id: '1',
        name: 'Test Product 1',
        description: 'A great test product',
        price: 29990,
        stock: 10,
        image: 'https://via.placeholder.com/300',
        category: 'electronics',
      },
    };

    const product = products[id as keyof typeof products];
    
    if (!product) {
      return new HttpResponse(null, { status: 404 });
    }

    return HttpResponse.json({
      success: true,
      data: product,
    });
  }),

  // POST /transactions
  http.post(`${API_BASE_URL}/transactions`, async ({ request }) => {
    const body = await request.json();
    
    return HttpResponse.json({
      success: true,
      data: {
        id: 'txn_test_123',
        amount: body.amount,
        status: 'PENDING',
        reference: 'REF_123',
        createdAt: new Date().toISOString(),
      },
    });
  }),

  // POST /transactions/:id/process-payment
  http.post(`${API_BASE_URL}/transactions/:id/process-payment`, () => {
    return HttpResponse.json({
      success: true,
      status: 'APPROVED',
    });
  }),
];