import { Page, Locator } from '@playwright/test';
import { BasePage } from './basePage';

export class CatalogPage extends BasePage {
  readonly searchInput: Locator;
  readonly genreSelect: Locator;
  readonly sortSelect: Locator;
  readonly searchButton: Locator;
  readonly bookCards: Locator;
  readonly resultsCount: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByPlaceholder('Title or author');
    this.genreSelect = page.locator('#filters select[name="genre"]');
    this.sortSelect = page.locator('#filters select[name="sort"]');
    this.searchButton = page.locator('#filters button[type="submit"]');
    this.bookCards = page.getByTestId('book-card');
    this.resultsCount = page.getByTestId('results-count');
  }

  async openCatalog() {
    await this.gotoPath('/');
  }

  async filterBooks(options: { search?: string; genre?: string }) {
    if (options.search !== undefined) {
      await this.searchInput.fill(options.search);
    }
    if (options.genre !== undefined) {
      await this.genreSelect.selectOption(options.genre);
    }
    await this.searchButton.click();
  }

  async addBookToCartByTitle(title: string) {
    const card = this.bookCards.filter({ hasText: title }).first();
    await card.getByRole('button', { name: new RegExp(`Add ${title} to cart`, 'i') }).click();
  }
}
