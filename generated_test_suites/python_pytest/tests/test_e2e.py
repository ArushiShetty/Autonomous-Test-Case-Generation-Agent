"""
AegisQA Generated Frontend E2E Tests
Domain: E-Commerce Transaction Engine
"""
import pytest

# Rationale: Fails early in Playwright if user attempts to input custom quantities exceeding maximum boundaries.
def test_ui_add_item_boundary_cap(page):
    page.goto("/product/item_101")
    page.fill("#qty-input", "15")
    page.click("#add-to-cart-btn")
    
    expect(page.locator("#cart-badge")).to_have_text("10")
    expect(page.locator(".toast-notice")).to_be_visible()
    assert "capped at 10" in page.locator(".toast-notice").text_content()