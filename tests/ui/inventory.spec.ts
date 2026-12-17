import { products } from '../../src/data/products';
import { expect, test } from '../../src/fixtures/ui.fixture';

test.describe('Product list', () => {
  test('sorts by price from low to high', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('lohi');
    const prices = await inventoryPage.listPrices();
    expect(prices).toHaveLength(6);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('sorts by price from high to low', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('hilo');
    const prices = await inventoryPage.listPrices();
    expect(prices).toHaveLength(6);
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test('sorting by name Z to A reverses the default order', async ({ inventoryPage }) => {
    const defaultOrder = await inventoryPage.listNames();
    await inventoryPage.sortBy('za');
    expect(await inventoryPage.listNames()).toEqual([...defaultOrder].reverse());
  });

  test('cart badge follows items added and removed', async ({ inventoryPage }) => {
    const { cartBadge } = inventoryPage.header;

    await inventoryPage.addToCart(products.backpack.name);
    await inventoryPage.addToCart(products.bikeLight.name);
    await expect(cartBadge).toHaveText('2');

    await inventoryPage.removeFromCart(products.backpack.name);
    await expect(cartBadge).toHaveText('1');

    await inventoryPage.removeFromCart(products.bikeLight.name);
    await expect(cartBadge).toBeHidden();
  });
});
