import { Page, Locator } from '@playwright/test';
import { BasePage } from './basePage';

export class CartPage extends BasePage {
  readonly cartRows: Locator;
  readonly emptyCartMessage: Locator;
  readonly subtotal: Locator;
  readonly shipping: Locator;
  readonly total: Locator;

  constructor(page: Page) {
    super(page);
    this.cartRows = page.getByTestId('cart-row');
    this.emptyCartMessage = page.getByTestId('empty-cart');
    this.subtotal = page.getByTestId('subtotal');
    this.shipping = page.getByTestId('shipping');
    this.total = page.getByTestId('total');
  }

  async openCartPage() {
    await this.gotoPath('/cart');
  }

  async setItemQuantity(bookTitle: string, quantity: number) {
    const row = this.cartRows.filter({ hasText: bookTitle }).first();
    const qtyInput = row.getByRole('spinbutton', { name: new RegExp(`Quantity for ${bookTitle}`, 'i') });
    await qtyInput.fill(String(quantity));
    await qtyInput.dispatchEvent('change');
  }

  async removeItem(bookTitle: string) {
    const row = this.cartRows.filter({ hasText: bookTitle }).first();
    await row.getByRole('button', { name: new RegExp(`Remove ${bookTitle}`, 'i') }).click();
  }
}
