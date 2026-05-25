"""
AegisQA Generated Integration Tests
Domain: E-Commerce Transaction Engine
"""
import pytest
import asyncio

# Rationale: Verifies that the cart state successfully writes to the persistent session cache in Redis.
async def test_persist_cart_state_to_redis():
    cart = ShoppingCart(mock_user.id)
    cart.add_item({"id": "item_101", "price": 99.99}, 2)
    is_saved = await SessionStore.save(cart)
    assert is_saved is True
    saved_cart = await SessionStore.get(mock_user.id)
    assert len(saved_cart["items"]) == 1

# Rationale: Guarantees checkout fails gracefully with descriptive errors if stock decreases prior to submission.
def test_decline_checkout_on_insufficient_stock():
    cart = ShoppingCart()
    cart.add_item({"id": "out_of_stock_item", "price": 49.99}, 5)
    InventoryService.set_stock("out_of_stock_item", 2)
    with pytest.raises(Exception, match="Insufficient inventory"):
        cart.checkout()