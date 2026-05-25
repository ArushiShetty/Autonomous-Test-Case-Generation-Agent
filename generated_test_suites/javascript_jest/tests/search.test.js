// AegisQA Jest Suite: Product Search & Catalog Management
const { searchProducts } = require('../src/search_logic');

describe('Product Search Catalog Tests', () => {
  test('should apply 20 item limit on large result sets', () => {
    const mockProducts = Array.from({ length: 30 }, (_, i) => ({ id: i+1, name: `Product ${i+1}`, category: 'General' }));
    const results = searchProducts('Product', mockProducts);
    expect(results.length).toBe(20);
  });
});
