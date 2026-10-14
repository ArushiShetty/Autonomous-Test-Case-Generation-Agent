/**
 * AegisQA Generated Integration Tests
 * Domain: E-Commerce Transaction Engine
 */

// Rationale: Verifies that the cart state successfully writes to the persistent session cache in Redis.
test('should persist cart state to session cache', async () => {
  const cart = new ShoppingCart(mockUser.id);
  cart.addItem({ id: 'item_101', price: 99.99 }, 2);
  const isSaved = await SessionStore.save(cart);
  expect(isSaved).toBe(true);
  const savedCart = await SessionStore.get(mockUser.id);
  expect(savedCart.items.length).toBe(1);
});

// Rationale: Guarantees checkout fails gracefully with descriptive errors if stock decreases prior to submission.
test('should decline checkout if stock drops below requested quantity', async () => {
  const cart = new ShoppingCart();
  cart.addItem({ id: 'out_of_stock_item', price: 49.99 }, 5);
  await InventoryService.setStock('out_of_stock_item', 2);
  await expect(cart.checkout()).rejects.toThrow('Insufficient inventory in warehouse');
});