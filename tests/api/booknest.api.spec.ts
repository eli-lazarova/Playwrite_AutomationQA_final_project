import { test, expect } from '@playwright/test';
import { BookNestApiClient, AuthResponse, BookResponse } from './booknestApi';
import { generateUniqueBook } from '../helpers/testData';

const ADMIN_EMAIL = process.env.BOOKNEST_ADMIN_EMAIL || 'admin@booknest.test';
const ADMIN_PASSWORD = process.env.BOOKNEST_ADMIN_PASSWORD || 'Admin123!';
const CUSTOMER_EMAIL = process.env.BOOKNEST_CUSTOMER_EMAIL || 'customer@booknest.test';
const CUSTOMER_PASSWORD = process.env.BOOKNEST_CUSTOMER_PASSWORD || 'Customer123!';

test.describe('BookNest API Tests', () => {
  let api: BookNestApiClient;

  test.beforeEach(async ({ request }) => {
    api = new BookNestApiClient(request);
  });

  test('GET /api/health returns healthy status', async () => {
    const res = await api.getHealth();
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ status: 'ok' });
  });

  test('Admin can create, read, update, and delete a book', async () => {
    const loginRes = await api.login(ADMIN_EMAIL, ADMIN_PASSWORD);
    expect(loginRes.status()).toBe(200);
    const { token } = (await loginRes.json()) as AuthResponse;

    const bookInput = generateUniqueBook({ price: 22.5, stock: 7 });
    const createRes = await api.createBook(bookInput, token);
    expect(createRes.status()).toBe(201);
    const created = (await createRes.json()) as BookResponse;
    expect(created.title).toBe(bookInput.title);
    expect(created.price).toBe(22.5);
    expect(created.stock).toBe(7);

    try {
      const getRes = await api.getBookById(created.id);
      expect(getRes.status()).toBe(200);

      const patchRes = await api.updateBook(created.id, { price: 19.99 }, token);
      expect(patchRes.status()).toBe(200);
      const updated = (await patchRes.json()) as BookResponse;
      expect(updated.price).toBe(19.99);
    } finally {
      await api.deleteBook(created.id, token);
    }
  });

  test('Customer cannot create a book (403 Forbidden)', async () => {
    const loginRes = await api.login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD);
    expect(loginRes.status()).toBe(200);
    const { token } = (await loginRes.json()) as AuthResponse;

    const bookInput = generateUniqueBook();
    const res = await api.createBook(bookInput, token);
    expect(res.status()).toBe(403);
    const body = await res.json();
    expect(body.error).toContain('Admin');
  });

  test('Customer can add an isolated book to cart and clean it up', async () => {
    const adminLogin = await api.login(ADMIN_EMAIL, ADMIN_PASSWORD);
    const { token: adminToken } = (await adminLogin.json()) as AuthResponse;
    const customerLogin = await api.login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD);
    const { token: customerToken } = (await customerLogin.json()) as AuthResponse;

    const bookRes = await api.createBook(generateUniqueBook({ price: 15.0, stock: 5 }), adminToken);
    expect(bookRes.status()).toBe(201);
    const book = (await bookRes.json()) as BookResponse;

    await api.clearCart(customerToken);
    try {
      const addRes = await api.addToCart(book.id, 2, customerToken);
      expect(addRes.status()).toBe(201);
      const cart = await addRes.json();
      expect(cart.subtotal).toBe(30);
    } finally {
      await api.clearCart(customerToken);
      await api.deleteBook(book.id, adminToken);
    }
  });
});
