"""
AegisQA Generated Security & Boundary Tests
Domain: E-Commerce Transaction Engine
"""
import pytest

# Rationale: Guarantees hackers cannot alter unit prices in requests to purchase expensive items for free.
def test_prevent_price_override():
    cart = ShoppingCart()
    # Hack attempt: inject cheap price in request
    cart.add_item({"id": "gold_watch", "price": 0.01}, 1)
    # Total must derive from internal product database
    assert cart.get_total() == 1000.00
    assert cart.get_total() != 0.01

# Rationale: Prevents race condition exploits that deplete inventory into negative values during high-frequency purchases.
async def test_concurrent_inventory_locking():
    # Setup inventory stock limit to 1
    InventoryService.set_stock("limited_item", 1)
    cart_a = ShoppingCart("user_A")
    cart_b = ShoppingCart("user_B")
    
    cart_a.add_item({"id": "limited_item", "price": 10.00}, 1)
    cart_b.add_item({"id": "limited_item", "price": 10.00}, 1)
    
    # Run checkouts concurrently
    tasks = [cart_a.checkout(), cart_b.checkout()]
    results = await gather_with_concurrency(tasks)
    
    success = [r for r in results if r["status"] == "success"]
    failed = [r for r in results if r["status"] == "failed"]
    
    assert len(success) == 1
    assert len(failed) == 1
    assert "sold out" in failed[0]["error"]