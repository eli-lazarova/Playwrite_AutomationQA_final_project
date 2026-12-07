import { test as base } from '@playwright/test';
import { CatalogPage } from '../pages/catalogPage';
import { CartPage } from '../pages/cartPage';
import { LoginPage } from '../pages/loginPage';
import { AuthResponse, BookNestApiClient, BookResponse } from '../api/booknestApi';
import { generateUniqueBook } from '../helpers/testData';

const ADMIN_EMAIL = process.env.BOOKNEST_ADMIN_EMAIL || 'admin@booknest.test';
const ADMIN_PASSWORD = process.env.BOOKNEST_ADMIN_PASSWORD || 'Admin123!';
const CUSTOMER_EMAIL = process.env.BOOKNEST_CUSTOMER_EMAIL || 'customer@booknest.test';
const CUSTOMER_PASSWORD = process.env.BOOKNEST_CUSTOMER_PASSWORD || 'Customer123!';

type BookNestFixtures = {
  catalogPage: CatalogPage;
  cartPage: CartPage;
  loginPage: LoginPage;
  booknestApi: BookNestApiClient;
  customerAuth: AuthResponse;
  isolatedBook: BookResponse;
};

export const test = base.extend<BookNestFixtures>({
  booknestApi: async ({ request }, use) => {
    await use(new BookNestApiClient(request));
  },
  catalogPage: async ({ page }, use) => {
    await use(new CatalogPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  customerAuth: async ({ page, booknestApi }, use) => {
    const loginRes = await booknestApi.login(CUSTOMER_EMAIL, CUSTOMER_PASSWORD);
    const auth = (await loginRes.json()) as AuthResponse;
    await booknestApi.clearCart(auth.token);

    await page.addInitScript(
      ({ token, user }) => {
        localStorage.setItem('booknest_token', token);
        localStorage.setItem('booknest_user', JSON.stringify(user));
      },
      { token: auth.token, user: auth.user }
    );

    try {
      await use(auth);
    } finally {
      await booknestApi.clearCart(auth.token);
    }
  },
  isolatedBook: async ({ booknestApi }, use) => {
    const adminRes = await booknestApi.login(ADMIN_EMAIL, ADMIN_PASSWORD);
    const adminAuth = (await adminRes.json()) as AuthResponse;
    const createRes = await booknestApi.createBook(
      generateUniqueBook({ price: 14.5, stock: 8 }),
      adminAuth.token
    );
    const created = (await createRes.json()) as BookResponse;

    try {
      await use(created);
    } finally {
      await booknestApi.deleteBook(created.id, adminAuth.token);
    }
  },
});

export { expect } from '@playwright/test';
