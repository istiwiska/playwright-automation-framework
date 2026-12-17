import { products, TAX_RATE } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/ui.fixture';

const customer = { firstName: 'Isti', lastName: 'Wiska', postalCode: '10110' };

test.describe('Cart and checkout', () => {
  test('completes an order and charges the right total', { tag: '@smoke' }, async ({
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    const order = [products.backpack, products.bikeLight];
    for (const product of order) await inventoryPage.addToCart(product.name);

    await inventoryPage.header.openCart();
    await expect(cartPage.itemNames).toHaveText(order.map((product) => product.name));

    await cartPage.checkout();
    await checkoutPage.submitCustomer(customer);

    const subtotal = order.reduce((sum, product) => sum + product.price, 0);
    const totals = await checkoutPage.readTotals();
    expect(totals.subtotal).toBeCloseTo(subtotal, 2);
    expect(totals.tax).toBeCloseTo(subtotal * TAX_RATE, 2);
    expect(totals.total).toBeCloseTo(totals.subtotal + totals.tax, 2);

    await checkoutPage.finish();
    await expect(checkoutPage.confirmation).toHaveText('Thank you for your order!');
    await expect(inventoryPage.header.cartBadge).toBeHidden();
  });

  test('item removed from the cart is gone', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(products.backpack.name);
    await inventoryPage.addToCart(products.onesie.name);
    await inventoryPage.header.openCart();

    await cartPage.remove(products.backpack.name);
    await expect(cartPage.itemNames).toHaveText([products.onesie.name]);
    await expect(inventoryPage.header.cartBadge).toHaveText('1');
  });

  const missingFields = [
    { field: 'firstName', message: 'First Name is required' },
    { field: 'lastName', message: 'Last Name is required' },
    { field: 'postalCode', message: 'Postal Code is required' },
  ] as const;

  for (const { field, message } of missingFields) {
    test(`checkout needs ${field}`, async ({ page, inventoryPage, cartPage, checkoutPage }) => {
      await inventoryPage.addToCart(products.backpack.name);
      await inventoryPage.header.openCart();
      await cartPage.checkout();

      await checkoutPage.submitCustomer({ ...customer, [field]: '' });
      await expect(checkoutPage.error).toContainText(message);
      await expect(page).toHaveURL(/checkout-step-one\.html$/);
    });
  }
});
