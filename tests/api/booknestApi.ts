import { APIRequestContext, APIResponse } from '@playwright/test';
import { BookData } from '../helpers/testData';

export interface AuthResponse {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
}

export interface BookResponse {
  id: number;
  title: string;
  author: string;
  genre: string;
  price: number;
  stock: number;
  inStock: boolean;
  rating: number;
  description: string;
}

function buildParams(
  raw?: Record<string, string | number | boolean | undefined>
): Record<string, string | number | boolean> | undefined {
  if (!raw) return undefined;
  const entries = Object.entries(raw).filter(
    (entry): entry is [string, string | number | boolean] => entry[1] !== undefined
  );
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

export class BookNestApiClient {
  constructor(private request: APIRequestContext) {}

  async getHealth(): Promise<APIResponse> {
    return this.request.get('/api/health');
  }

  async login(email: string, password: string): Promise<APIResponse> {
    return this.request.post('/api/auth/login', {
      data: { email, password },
    });
  }

  async register(name: string, email: string, password: string): Promise<APIResponse> {
    return this.request.post('/api/auth/register', {
      data: { name, email, password },
    });
  }

  async getAllBooks(params?: { search?: string; genre?: string; sort?: string }): Promise<APIResponse> {
    const queryParams = buildParams(params);
    return queryParams ? this.request.get('/api/books', { params: queryParams }) : this.request.get('/api/books');
  }

  async getBookById(id: number | string): Promise<APIResponse> {
    return this.request.get(`/api/books/${id}`);
  }

  async createBook(bookData: BookData, token: string): Promise<APIResponse> {
    return this.request.post('/api/books', {
      headers: { Authorization: `Bearer ${token}` },
      data: bookData,
    });
  }

  async updateBook(id: number | string, bookData: Partial<BookData>, token: string): Promise<APIResponse> {
    return this.request.patch(`/api/books/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      data: bookData,
    });
  }

  async deleteBook(id: number | string, token: string): Promise<APIResponse> {
    return this.request.delete(`/api/books/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getCart(token: string, promo?: string): Promise<APIResponse> {
    const queryParams = buildParams({ promo });
    return this.request.get('/api/cart', {
      headers: { Authorization: `Bearer ${token}` },
      ...(queryParams ? { params: queryParams } : {}),
    });
  }

  async addToCart(bookId: number, quantity: number, token: string): Promise<APIResponse> {
    return this.request.post('/api/cart/items', {
      headers: { Authorization: `Bearer ${token}` },
      data: { bookId, quantity },
    });
  }

  async removeFromCart(bookId: number, token: string): Promise<APIResponse> {
    return this.request.delete(`/api/cart/items/${bookId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async clearCart(token: string): Promise<void> {
    const res = await this.getCart(token);
    if (!res.ok()) return;
    const cart = await res.json();
    const items: Array<{ bookId: number }> = cart.items ?? [];
    for (const item of items) {
      await this.removeFromCart(item.bookId, token);
    }
  }
}
