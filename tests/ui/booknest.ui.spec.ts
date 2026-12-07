import { test, expect } from '../fixtures/booknestFixtures';
import { searchFilterCases } from '../helpers/testData';

const CUSTOMER_EMAIL = process.env.BOOKNEST_CUSTOMER_EMAIL || 'customer@booknest.test';
const CUSTOMER_PASSWORD = process.env.BOOKNEST_CUSTOMER_PASSWORD || 'Customer123!';

test.describe('BookNest UI Tests', () => {
  test('Catalog displays seeded books on initial load', async ({ catalogPage }) => {
    await catalogPage.openCatalog();
    await expect(catalogPage.bookCards.first()).toBeVisible();
    const count = await catalogPage.bookCards.count();
    expect(count).toBeGreaterThan(0);
  });

  for (const dataCase of searchFilterCases) {
    test(`Catalog filtering: ${dataCase.name}`, async ({ catalogPage }) => {
      await catalogPage.openCatalog();
      await catalogPage.filterBooks({ search: dataCase.search, genre: dataCase.genre });

      const count = await catalogPage.bookCards.count();
      if (dataCase.expectedMinCount > 0) {
        expect(count).toBeGreaterThanOrEqual(dataCase.expectedMinCount);
      } else {
        expect(count).toBe(0);
      }
    });
  }

  test('Customer can log in through the UI and see greeting in header', async ({ loginPage }) => {
    await loginPage.loginAs(CUSTOMER_EMAIL, CUSTOMER_PASSWORD);
    await expect(loginPage.currentUserLabel).toContainText('Maria Petrova');
  });

  test('Invalid login credentials show an error message', async ({ loginPage }) => {
    await loginPage.loginAs(CUSTOMER_EMAIL, 'WrongPassword999!');
    await expect(loginPage.messageBanner).toBeVisible();
    await expect(loginPage.messageBanner).toContainText(/invalid email or password/i);
  });

  test('Guest opening cart is redirected to login page', async ({ cartPage }) => {
    await cartPage.openCartPage();
    await expect(cartPage.page).toHaveURL(/\/login/);
  });

  test('Authenticated customer can add isolated book from catalog to cart', async ({
    catalogPage,
    cartPage,
    customerAuth,
    isolatedBook,
  }) => {
    void customerAuth;
    await catalogPage.openCatalog();
    await catalogPage.addBookToCartByTitle(isolatedBook.title);
    await expect(catalogPage.messageBanner).toBeVisible();

    await cartPage.openCartPage();
    await expect(cartPage.subtotal).toHaveText('€14.50');
  });

  test('Customer can update quantity and remove item in cart (API setup)', async ({
    booknestApi,
    cartPage,
    customerAuth,
    isolatedBook,
  }) => {
    await booknestApi.addToCart(isolatedBook.id, 1, customerAuth.token);
    await cartPage.openCartPage();
    await expect(cartPage.subtotal).toHaveText('€14.50');

    await cartPage.setItemQuantity(isolatedBook.title, 2);
    await expect(cartPage.messageBanner).toHaveText('Cart updated');
    await expect(cartPage.subtotal).toHaveText('€29.00');

    await cartPage.removeItem(isolatedBook.title);
    await expect(cartPage.emptyCartMessage).toBeVisible();
  });
});
