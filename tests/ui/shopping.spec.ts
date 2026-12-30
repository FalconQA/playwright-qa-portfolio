import { expect, test } from '../../fixtures/ui';

const BACKPACK = 'Sauce Labs Backpack';
const BIKE_LIGHT = 'Sauce Labs Bike Light';

test.describe('Shopping', () => {
  test('products are sorted by price from low to high', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('lohi');

    const prices = await inventoryPage.prices();
    expect(prices).toHaveLength(6);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('cart badge follows added and removed products', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(BACKPACK);
    await inventoryPage.addToCart(BIKE_LIGHT);
    await expect(inventoryPage.cartBadge).toHaveText('2');

    await inventoryPage.removeFromCart(BACKPACK);
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });

  test('customer completes an order and the total adds up', async ({ inventoryPage, checkoutPage }) => {
    await inventoryPage.addToCart(BACKPACK);
    await inventoryPage.addToCart(BIKE_LIGHT);
    await inventoryPage.openCart();
    await expect(checkoutPage.itemNames).toHaveText([BACKPACK, BIKE_LIGHT]);

    await checkoutPage.start();
    await checkoutPage.submitCustomer({ firstName: 'Test', lastName: 'Customer', postalCode: '1300' });

    const { subtotal, tax, total } = await checkoutPage.totals();
    expect(subtotal).toBeCloseTo(29.99 + 9.99, 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);

    await checkoutPage.finish();
    await expect(checkoutPage.confirmation).toHaveText('Thank you for your order!');
    await expect(inventoryPage.cartBadge).toBeHidden();
  });

  test('checkout requires a postal code', async ({ inventoryPage, checkoutPage }) => {
    await inventoryPage.addToCart(BACKPACK);
    await inventoryPage.openCart();
    await checkoutPage.start();
    await checkoutPage.submitCustomer({ firstName: 'Test', lastName: 'Customer', postalCode: '' });

    await expect(checkoutPage.error).toContainText('Postal Code is required');
  });
});
