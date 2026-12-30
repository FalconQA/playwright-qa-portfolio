import { PASSWORD, users } from '../../data/users';
import { expect, test } from '../../fixtures/ui';

test.describe('Login', () => {
  test('standard user reaches the product page', async ({ page, loginPage }) => {
    await loginPage.login(users.standard, PASSWORD);

    await expect(page).toHaveURL(/inventory\.html$/);
    await expect(page.getByTestId('inventory-item')).toHaveCount(6);
  });

  test('locked out user sees a clear error and stays on the login page', async ({ page, loginPage }) => {
    await loginPage.login(users.lockedOut, PASSWORD);

    await expect(loginPage.error).toContainText('this user has been locked out');
    await expect(page).not.toHaveURL(/inventory/);
  });

  test('product page cannot be opened without logging in', async ({ page, loginPage }) => {
    await page.goto('/inventory.html');

    await expect(loginPage.error).toContainText("You can only access '/inventory.html' when you are logged in");
  });
});
