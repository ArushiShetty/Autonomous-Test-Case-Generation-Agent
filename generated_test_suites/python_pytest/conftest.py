# Standard Pytest Configuration and Global Fixtures
import pytest

@pytest.fixture
def mock_user():
    class User:
        id = "usr_99"
        email = "user@test.com"
    return User()
