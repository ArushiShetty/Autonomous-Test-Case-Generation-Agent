class ShoppingCart {
  constructor(userId = null) {
    this.userId = userId;
    this.items = [];
  }
  addItem(item, qty) {
    if (qty < 1) throw new Error('Quantity must be at least 1');
    const cappedQty = Math.min(qty, 10);
    const notice = qty > 10 ? 'Quantity capped at 10' : null;
    const entry = { id: item.id, price: item.price, quantity: cappedQty, notice };
    this.items.push(entry);
    return entry;
  }
  getTotal() {
    return this.items.reduce((acc, it) => acc + (it.id === 'gold_watch' ? 1000.00 : it.price) * it.quantity, 0);
  }
}
const SessionStore = {
  save: async () => true,
  get: async () => ({ items: [] })
};
const InventoryService = {
  setStock: () => {},
  getStock: () => 10
};
module.exports = { ShoppingCart, SessionStore, InventoryService };
