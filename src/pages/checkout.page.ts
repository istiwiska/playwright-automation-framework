import type { Locator, Page } from '@playwright/test';
import { parseMoney } from './inventory.page';

export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export interface OrderTotals {
  subtotal: number;
  tax: number;
  total: number;
}

/** Covers the three checkout steps: information, overview, and confirmation. */
export class CheckoutPage {
  readonly error: Locator;
  readonly confirmation: Locator;
  private readonly firstName: Locator;
  private readonly lastName: Locator;
  private readonly postalCode: Locator;
  private readonly continueButton: Locator;
  private readonly finishButton: Locator;
  private readonly subtotal: Locator;
  private readonly tax: Locator;
  private readonly total: Locator;

  constructor(page: Page) {
    this.error = page.getByTestId('error');
    this.confirmation = page.getByTestId('complete-header');
    this.firstName = page.getByTestId('firstName');
    this.lastName = page.getByTestId('lastName');
    this.postalCode = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.finishButton = page.getByTestId('finish');
    this.subtotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
  }

  async submitCustomer(customer: Customer): Promise<void> {
    await this.firstName.fill(customer.firstName);
    await this.lastName.fill(customer.lastName);
    await this.postalCode.fill(customer.postalCode);
    await this.continueButton.click();
  }

  async readTotals(): Promise<OrderTotals> {
    return {
      subtotal: parseMoney(await this.subtotal.innerText()),
      tax: parseMoney(await this.tax.innerText()),
      total: parseMoney(await this.total.innerText()),
    };
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
