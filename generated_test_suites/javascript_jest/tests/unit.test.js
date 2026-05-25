/**
 * AegisQA Generated Unit Tests
 * Domain: E-commerce/Shopping Cart
 */

// Rationale: Ensures the core quantity validation logic correctly identifies valid inputs, preventing business rule violations at the earliest stage.
describe('quantityValidator', () => { it('should return true for quantity within 1-10', () => { expect(quantityValidator(5)).toBe(true); expect(quantityValidator(1)).toBe(true); expect(quantityValidator(10)).toBe(true); }); });

// Rationale: Verifies that quantities below the minimum threshold are correctly rejected, aligning with the requirement to prevent invalid cart states.
describe('quantityValidator', () => { it('should return false for quantity less than 1', () => { expect(quantityValidator(0)).toBe(false); expect(quantityValidator(-1)).toBe(false); }); });

// Rationale: Confirms that quantities exceeding the maximum allowed are flagged as invalid by the core validation logic, which an upstream capping mechanism (e.g., frontend) should then handle.
describe('quantityValidator', () => { it('should return false for quantity greater than 10', () => { expect(quantityValidator(11)).toBe(false); expect(quantityValidator(100)).toBe(false); }); });

// Rationale: Ensures the financial logic for aggregating item prices is accurate, critical for correct pricing display and order processing.
describe('cartCalculator', () => { it('should calculate correct subtotal for multiple items', () => { const items = [{ price: 10.50, quantity: 2 }, { price: 5.00, quantity: 3 }]; expect(cartCalculator.calculateSubtotal(items)).toBe(36.00); }); it('should handle empty cart', () => { expect(cartCalculator.calculateSubtotal([])).toBe(0.00); }); });