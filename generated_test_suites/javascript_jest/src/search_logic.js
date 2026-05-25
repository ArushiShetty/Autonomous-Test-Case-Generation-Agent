function searchProducts(query, allProducts) {
  const filtered = allProducts.filter(p => p.name.toLowerCase().includes(query.toLowerCase()));
  return filtered.slice(0, 20);
}
module.exports = { searchProducts };
