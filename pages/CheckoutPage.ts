import type { Locator, Page } from '@playwright/test';

export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

/** Covers the cart, the customer form and the order overview. */
export class CheckoutPage {
  readonly error: Locator;
  readonly itemNames: Locator;
  readonly confirmation: Locator;

  constructor(private readonly page: Page) {
    this.error = page.getByTestId('error');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.confirmation = page.getByTestId('complete-header');
  }

  async start() {
    await this.page.getByTestId('checkout').click();
  }

  async submitCustomer(customer: Customer) {
    await this.page.getByTestId('firstName').fill(customer.firstName);
    await this.page.getByTestId('lastName').fill(customer.lastName);
    await this.page.getByTestId('postalCode').fill(customer.postalCode);
    await this.page.getByTestId('continue').click();
  }

  async finish() {
    await this.page.getByTestId('finish').click();
  }

  /** Reads subtotal, tax and total from the order overview. */
  async totals() {
    return {
      subtotal: await this.amount('subtotal-label'),
      tax: await this.amount('tax-label'),
      total: await this.amount('total-label'),
    };
  }

  private async amount(testId: string): Promise<number> {
    const text = await this.page.getByTestId(testId).innerText();
    const match = text.match(/\$(\d+\.\d{2})/);
    if (!match) throw new Error(`No amount found in "${text}"`);
    return Number(match[1]);
  }
}
