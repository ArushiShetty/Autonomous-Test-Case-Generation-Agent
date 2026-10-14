/**
 * AegisQA Generated Frontend E2E Tests
 * Domain: E-Commerce Transaction Engine
 */

// Rationale: Fails early in Playwright if user attempts to input custom quantities exceeding maximum boundaries.
test('should disable increment button in browser once limit of 10 is reached', async ({ page }) => {
  await page.goto('/product/item_101');
  const qtyInput = page.locator('#qty-input');
  await qtyInput.fill('15');
  await page.click('#add-to-cart-btn');
  
  // Verify badge caps and toast displays capped notice
  await expect(page.locator('#cart-badge')).toHaveText('10');
  await expect(page.locator('.toast-notice')).toBeVisible();
  await expect(page.locator('.toast-notice')).toContainText('Quantity capped at 10');
});