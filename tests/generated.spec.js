const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { AbTestPage } = require('../pages/AbTestPage');

test.describe('AI Generated Test Cases', () => {

  test('TC-NEW-06: Browser back and forward navigation works', async ({ page }) => {
    const home = new HomePage(page);
    const abTest = new AbTestPage(page);

    // Open homepage
    await home.goto();
    await expect(home.heading).toBeVisible();

    // Navigate to A/B Testing
    await home.openAbTesting();
    await expect(abTest.heading).toBeVisible();

    // Go back to homepage
    await page.goBack();
    await expect(home.heading).toBeVisible();

    // Go forward to A/B Testing
    await page.goForward();
    await expect(abTest.heading).toBeVisible();

    // Verify final URL
    await expect(page).toHaveURL(/\/abtest$/);
  });

});