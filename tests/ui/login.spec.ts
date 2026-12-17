import { users } from '../../src/data/users';
import { expect, test } from '../../src/fixtures/ui.fixture';

test.describe('Login', () => {
  test('valid user reaches the product list', { tag: '@smoke' }, async ({ page, inventoryPage }) => {
    await expect(page).toHaveURL(/inventory\.html$/);
    await expect(inventoryPage.header.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  const rejected = [
    {
      title: 'locked out user',
      user: users.lockedOut,
      message: 'Sorry, this user has been locked out.',
    },
    {
      title: 'wrong password',
      user: { ...users.standard, password: 'wrong-password' },
      message: 'Username and password do not match any user in this service',
    },
    {
      title: 'empty username',
      user: { username: '', password: users.standard.password },
      message: 'Username is required',
    },
    {
      title: 'empty password',
      user: { username: users.standard.username, password: '' },
      message: 'Password is required',
    },
  ];

  for (const { title, user, message } of rejected) {
    test(`${title} is rejected with a clear message`, async ({ page, loginPage }) => {
      await loginPage.login(user);
      await expect(loginPage.error).toContainText(message);
      await expect(page).not.toHaveURL(/inventory/);
    });
  }

  test('product list stays protected after logout', async ({ page, inventoryPage, loginPage }) => {
    await inventoryPage.header.logout();
    await expect(loginPage.submit).toBeVisible();

    await page.goBack();
    await expect(loginPage.error).toContainText("You can only access '/inventory.html' when you are logged in.");
    await expect(inventoryPage.items).toHaveCount(0);
  });
});
