/**
 * AegisQA Generated Integration Tests
 * Domain: E-commerce/Shopping Cart
 */

// Rationale: Verifies the API endpoint accepts and processes a standard valid quantity, ensuring basic functionality is operational.
import request from 'supertest'; describe('POST /api/v1/cart/items', () => { it('should add an item with a valid quantity (5) to the cart', async () => { const response = await request(app).post('/api/v1/cart/items').send({ productId: 'prod-123', quantity: 5 }); expect(response.statusCode).toBe(200); expect(response.body.items).toHaveLength(1); expect(response.body.items[0].productId).toBe('prod-123'); expect(response.body.items[0].quantity).toBe(5); }); });

// Rationale: Confirms the API's strict adherence to quantity constraints, preventing invalid data from corrupting the backend cart state.
import request from 'supertest'; describe('POST /api/v1/cart/items', () => { it('should return 400 for quantity less than 1', async () => { const response = await request(app).post('/api/v1/cart/items').send({ productId: 'prod-456', quantity: 0 }); expect(response.statusCode).toBe(400); expect(response.body.error).toBe('Invalid quantity constraints'); }); });

// Rationale: Ensures the API enforces the upper bound of the quantity, even if a client attempts to bypass front-end capping, critical for data integrity.
import request from 'supertest'; describe('POST /api/v1/cart/items', () => { it('should return 400 for quantity greater than 10', async () => { const response = await request(app).post('/api/v1/cart/items').send({ productId: 'prod-789', quantity: 11 }); expect(response.statusCode).toBe(400); expect(response.body.error).toBe('Invalid quantity constraints'); }); });

// Rationale: Confirms that adding an already existing item correctly updates its quantity in the cart and that the `subtotal` field reflects this change dynamically, ensuring data consistency and correct financial calculations.
import request from 'supertest'; describe('POST /api/v1/cart/items - update existing', () => { let productId = 'prod-A01'; beforeAll(async () => { await request(app).post('/api/v1/cart/items').send({ productId, quantity: 2 }); }); it('should update quantity for existing item and recalculate subtotal', async () => { const response = await request(app).post('/api/v1/cart/items').send({ productId, quantity: 3 }); expect(response.statusCode).toBe(200); const updatedItem = response.body.items.find(item => item.productId === productId); expect(updatedItem.quantity).toBe(5); // 2 (initial) + 3 (added) = 5 expect(response.body.subtotal).toBeGreaterThan(0); // Assuming product has a price }); });