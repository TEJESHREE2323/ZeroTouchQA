const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { AbTestPage } = require('../pages/AbTestPage');
const { AddRemoveElementsPage } = require('../pages/AddRemoveElementsPage');
const { ErrorPage } = require('../pages/ErrorPage');

test.describe('KAN-4: Website navigation', () => {
  test('TC-01: homepage loads', async ({ page }) => {
    const home = new HomePage(page);
    const response = await home.goto();

    expect(response.status()).toBe(200);
    await expect(home.heading).toBeVisible();
    await expect(home.abTestingLink).toBeVisible();
    await expect(home.addRemoveLink).toBeVisible();
  });

  test('TC-02: A/B Testing link opens its page', async ({ page }) => {
    const home = new HomePage(page);
    const abTest = new AbTestPage(page);
    await home.goto();
    await home.openAbTesting();

    await expect(page).toHaveURL(/\/abtest$/);
    await expect(abTest.heading).toBeVisible();
  });

  test('TC-03: Add/Remove Elements link opens its page', async ({ page }) => {
    const home = new HomePage(page);
    const addRemove = new AddRemoveElementsPage(page);
    await home.goto();
    await home.openAddRemoveElements();

    await expect(page).toHaveURL(/\/add_remove_elements\/$/);
    await expect(addRemove.heading).toBeVisible();
  });

  test('TC-04: Add Element creates one Delete button', async ({ page }) => {
    const addRemove = new AddRemoveElementsPage(page);
    await addRemove.goto();
    await expect(addRemove.deleteButtons).toHaveCount(0);
    await addRemove.addElement();

    await expect(addRemove.deleteButtons).toHaveCount(1);
  });

  test('TC-05: Delete removes one element', async ({ page }) => {
    const addRemove = new AddRemoveElementsPage(page);
    await addRemove.goto();
    await addRemove.addElement();
    await addRemove.addElement();
    await expect(addRemove.deleteButtons).toHaveCount(2);
    await addRemove.deleteFirstElement();

    await expect(addRemove.deleteButtons).toHaveCount(1);
  });

  test('TC-06: invalid URL returns HTTP 404', async ({ page }) => {
    const errorPage = new ErrorPage(page);
    const response = await errorPage.gotoInvalidUrl();

    expect(response.status()).toBe(404);
  });

  test('TC-07: invalid URL shows a Not Found message', async ({ page }) => {
    const errorPage = new ErrorPage(page);
    await errorPage.gotoInvalidUrl();

    await expect(errorPage.message).toBeVisible();
  });

  test('TC-08: browser back and forward work', async ({ page }) => {
    const home = new HomePage(page);
    const abTest = new AbTestPage(page);
    await home.goto();
    await home.openAbTesting();
    await expect(abTest.heading).toBeVisible();

    await page.goBack();
    await expect(home.heading).toBeVisible();

    await page.goForward();
    await expect(page).toHaveURL(/\/abtest$/);
    await expect(abTest.heading).toBeVisible();
  });
    // Blocked: the target site has no About or Contact links
  test.fixme('TC-09: About and Contact links open the correct pages', async () => {});

  // Blocked: the target site has no Home link
  test.fixme('TC-10: Home link returns to the homepage', async () => {});
});