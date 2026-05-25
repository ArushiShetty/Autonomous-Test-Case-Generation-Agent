// AegisQA Jest Suite: E-Commerce Transaction Engine
const { ShoppingCart, SessionStore, InventoryService } = require('../src/cart_logic');

describe('Shopping Cart Unit Tests', () => {
  test('should throw error when adding item with quantity less than 1', () => {
    const cart = new ShoppingCart();
    expect(() => {
      cart.addItem({ id: 'item_101', price: 99.99 }, 0);
    }).toThrow('Quantity must be at least 1');
  });

  test('should cap quantity at 10 and set notice flag', () => {
    const cart = new ShoppingCart();
    const result = cart.addItem({ id: 'item_101', price: 99.99 }, 15);
    expect(result.quantity).toBe(10);
    expect(result.notice).toBe('Quantity capped at 10');
  });

  test('should accurately calculate total price for multiple items', () => {
    const cart = new ShoppingCart();
    cart.addItem({ id: 'item_101', price: 10.99 }, 2);
    cart.addItem({ id: 'item_202', price: 5.50 }, 1);
    expect(cart.getTotal()).toBe(27.48);
  });
});

describe('Shopping Cart Integration Tests', () => {
  test('should persist cart state to session cache', async () => {
    const cart = new ShoppingCart('user_99');
    cart.addItem({ id: 'item_101', price: 99.99 }, 2);
    const isSaved = await SessionStore.save(cart);
    expect(isSaved).toBe(true);
  });
});
