import type { Locator, Page } from '@playwright/test';
import { Header } from './header.component';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage {
  readonly header: Header;
  readonly items: Locator;
  private readonly sort: Locator;
  private readonly names: Locator;
  private readonly prices: Locator;

  constructor(page: Page) {
    this.header = new Header(page);
    this.items = page.getByTestId('inventory-item');
    this.sort = page.getByTestId('product-sort-container');
    this.names = page.getByTestId('inventory-item-name');
    this.prices = page.getByTestId('inventory-item-price');
  }

  item(name: string): Locator {
    return this.items.filter({ hasText: name });
  }

  async addToCart(name: string): Promise<void> {
    await this.item(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async removeFromCart(name: string): Promise<void> {
    await this.item(name).getByRole('button', { name: 'Remove' }).click();
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sort.selectOption(option);
  }

  async listNames(): Promise<string[]> {
    return this.names.allInnerTexts();
  }

  async listPrices(): Promise<number[]> {
    return (await this.prices.allInnerTexts()).map(parseMoney);
  }
}

/** "Item total: $39.98" -> 39.98 */
export function parseMoney(text: string): number {
  const match = /\$(\d+(?:\.\d+)?)/.exec(text);
  if (!match) throw new Error(`No dollar amount in "${text}"`);
  return Number(match[1]);
}
