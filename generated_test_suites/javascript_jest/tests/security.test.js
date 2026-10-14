/**
 * AegisQA Generated Security & Boundary Tests
 * Domain: E-Commerce Transaction Engine
 */

// Rationale: Guarantees hackers cannot alter unit prices in requests to purchase expensive items for free.
test('should fetch item price from source of truth, ignoring payload price override', () => {
  const cart = new ShoppingCart();
  // Attempting to override 1000$ item to 0.01$
  cart.addItem({ id: 'gold_watch', price: 0.01 }, 1);
  const total = cart.getTotal();
  expect(total).not.toBe(0.01);
  expect(total).toBe(1000.00); // Enforces master database price
});

// Rationale: Prevents race condition exploits that deplete inventory into negative values during high-frequency purchases.
test('should implement transaction isolation locks during concurrent checkouts', async () => {
  const cart1 = new ShoppingCart('user_A');
  const cart2 = new ShoppingCart('user_B');
  await InventoryService.setStock('limited_item', 1);
  
  cart1.addItem({ id: 'limited_item', price: 10.00 }, 1);
  cart2.addItem({ id: 'limited_item', price: 10.00 }, 1);
  
  // Submit checkouts simultaneously
  const results = await Promise.allSettled([
    cart1.checkout(),
    cart2.checkout()
  ]);
  
  const successes = results.filter(r => r.status === 'fulfilled');
  const failures = results.filter(r => r.status === 'rejected');
  
  expect(successes.length).toBe(1);
  expect(failures.length).toBe(1);
  expect(failures[0].reason.message).toContain('Item is already sold out');
});