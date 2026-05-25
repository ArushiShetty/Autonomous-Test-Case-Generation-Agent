/**
 * AegisQA Generated Frontend E2E Tests
 * Domain: E-commerce/Shopping Cart
 */

// Rationale: Verifies the end-to-end user flow for a standard 'add to cart' action, ensuring the UI correctly reflects the cart state and calculations.
import { test, expect } from '@playwright/test'; test('should add item with quantity 1 and update cart badge', async ({ page }) => { await page.goto('/product/1'); await page.selectOption('#quantity-dropdown', '1'); await page.click('#add-to-cart-button'); await expect(page.locator('#cart-badge')).toHaveText('1'); await expect(page.locator('#cart-subtotal')).toContainText('$10.00'); // Assuming price of item 1 is $10.00 });

// Rationale: Confirms the frontend's implementation of the quantity capping logic and the associated user feedback, ensuring a smooth user experience even with out-of-bounds inputs.
import { test, expect } from '@playwright/test'; test('should cap quantity at 10 and show notice for input 15', async ({ page }) => { await page.goto('/product/1'); await page.selectOption('#quantity-dropdown', '15'); // User selects 15, frontend should cap it to 10 await page.click('#add-to-cart-button'); await expect(page.locator('.toast-notification')).toContainText('Quantity capped at 10'); await expect(page.locator('#cart-badge')).toHaveText('10'); await expect(page.locator('#cart-subtotal')).toContainText('$100.00'); // Assuming price $10.00 * 10 });

// Rationale: Validates the frontend's handling of invalid minimum quantity, preventing the user from attempting an invalid action and providing appropriate feedback.
import { test, expect } from '@playwright/test'; test('should prevent adding quantity 0 and show error', async ({ page }) => { await page.goto('/product/1'); await page.selectOption('#quantity-dropdown', '0'); // User selects 0 await page.click('#add-to-cart-button'); await expect(page.locator('.error-message')).toBeVisible(); await expect(page.locator('.error-message')).toContainText('Quantity must be at least 1'); await expect(page.locator('#cart-badge')).not.toHaveText('0'); // Cart should not update });

// Rationale: Ensures the cart dynamically aggregates unique items and their quantities, and correctly calculates the overall subtotal and item count, reflecting accurate cart state.
import { test, expect } from '@playwright/test'; test('should add multiple distinct items and update cart badge/subtotal', async ({ page }) => { await page.goto('/product/1'); await page.selectOption('#quantity-dropdown', '2'); await page.click('#add-to-cart-button'); await expect(page.locator('#cart-badge')).toHaveText('2'); await page.goto('/product/2'); await page.selectOption('#quantity-dropdown', '3'); await page.click('#add-to-cart-button'); await expect(page.locator('#cart-badge')).toHaveText('5'); // 2 + 3 await expect(page.locator('#cart-subtotal')).toContainText('$XXX.YY'); // Calculate based on product prices });