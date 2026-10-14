/**
 * AegisQA Generated Unit Tests
 * Domain: E-Commerce Transaction Engine
 */

// Rationale: Ensures the system intercepts invalid zero or negative inputs before modifying cart state.
test('should throw error when adding item with quantity less than 1', () => {
  const cart = new ShoppingCart();
  expect(() => {
    cart.addItem({ id: 'item_101', price: 99.99 }, 0);
  }).toThrow('Quantity must be at least 1');
});

// Rationale: Verifies bulk caps are correctly enforced and a notification flag is raised.
test('should cap quantity at 10 and set notice flag', () => {
  const cart = new ShoppingCart();
  const result = cart.addItem({ id: 'item_101', price: 99.99 }, 15);
  expect(result.quantity).toBe(10);
  expect(result.notice).toBe('Quantity capped at 10');
});

// Rationale: Ensures decimal arithmetic correctly reflects item count changes without float imprecision bugs.
test('should accurately calculate total price for multiple items', () => {
  const cart = new ShoppingCart();
  cart.addItem({ id: 'item_101', price: 10.99 }, 2);
  cart.addItem({ id: 'item_202', price: 5.50 }, 1);
  expect(cart.getTotal()).toBe(27.48);
});