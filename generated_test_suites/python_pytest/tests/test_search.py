"""
AegisQA Autonomous Generated Pytest Suite
Domain: E-commerce Product Search & Catalog Management
"""
import pytest

def search_products(query, all_products):
    filtered = [p for p in all_products if query.lower() in p['name'].lower() or query.lower() in p['category'].lower()]
    return filtered[:20]

def test_search_products_applies_20_item_limit():
    mock_products = [{'id': i + 1, 'name': f'Product {i + 1}', 'category': 'Electronics'} for i in range(30)]
    results = search_products('Product', mock_products)
    assert len(results) == 20

def test_search_products_returns_empty_for_no_match():
    mock_products = [{'id': 1, 'name': 'Laptop', 'category': 'Electronics'}]
    results = search_products('NonExistent', mock_products)
    assert len(results) == 0

def test_search_products_filters_by_category():
    mock_products = [
        {'id': 1, 'name': 'Book A', 'category': 'Books'},
        {'id': 2, 'name': 'Book B', 'category': 'Books'},
        {'id': 3, 'name': 'Laptop X', 'category': 'Electronics'}
    ]
    results = search_products('Books', mock_products)
    assert len(results) == 2
    assert all(p['category'] == 'Books' for p in results)
