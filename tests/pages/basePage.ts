import { Page, Locator } from '@playwright/test';

export class BasePage {
  readonly page: Page;
  readonly messageBanner: Locator;
  readonly currentUserLabel: Locator;
  readonly cartLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.messageBanner = page.locator('#message');
    this.currentUserLabel = page.getByTestId('current-user');
    this.cartLink = page.getByRole('link', { name: /Cart/i });
  }

  async gotoPath(path: string = '/') {
    await this.page.goto(path);
  }

  async openCart() {
    await this.cartLink.click();
  }
}
