"""
AegisQA Generated Unit Tests
Domain: E-Commerce Transaction Engine
"""
import pytest

# Rationale: Ensures the system intercepts invalid zero or negative inputs before modifying cart state.
def test_reject_quantity_less_than_one():
    cart = ShoppingCart()
    with pytest.raises(ValueError, match="Quantity must be at least 1"):
        cart.add_item({"id": "item_101", "price": 99.99}, 0)

# Rationale: Verifies bulk caps are correctly enforced and a notification flag is raised.
def test_cap_quantity_at_ten():
    cart = ShoppingCart()
    result = cart.add_item({"id": "item_101", "price": 99.99}, 15)
    assert result["quantity"] == 10
    assert result["notice"] == "Quantity capped at 10"

# Rationale: Ensures decimal arithmetic correctly reflects item count changes without float imprecision bugs.
def test_total_price_recalculation():
    cart = ShoppingCart()
    cart.add_item({"id": "item_101", "price": 10.99}, 2)
    cart.add_item({"id": "item_202", "price": 5.50}, 1)
    assert cart.get_total() == 27.48