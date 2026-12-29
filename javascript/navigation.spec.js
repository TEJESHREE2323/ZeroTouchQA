
const { test, expect } = require('@playwright/test');

test('Verify homepage', async ({ page }) => {
  await page.goto('https://the-internet.herokuapp.com/');
  await expect(page.locator('h1')).toContainText('Welcome to the-internet');
});

test('Verify navigation links', async ({ page }) => {
  await page.goto('https://the-internet.herokuapp.com/');

  await page.getByText('A/B Testing').click();
  await expect(page.locator('h3')).toContainText('A/B Test');

  await page.goto('https://the-internet.herokuapp.com/');
  await page.getByText('Add/Remove Elements').click();
  await expect(page.locator('h3')).toContainText('Add/Remove Elements');
});

test('Verify Add Element button', async ({ page }) => {
  await page.goto('https://the-internet.herokuapp.com/add_remove_elements/');

  await page.getByRole('button', { name: 'Add Element' }).click();
  await expect(page.getByRole('button', { name: 'Delete' })).toBeVisible();
});

test('Verify invalid URL', async ({ page }) => {
  const response = await page.goto('https://the-internet.herokuapp.com/invalid-page');
  expect(response.status()).toBe(404);
});
