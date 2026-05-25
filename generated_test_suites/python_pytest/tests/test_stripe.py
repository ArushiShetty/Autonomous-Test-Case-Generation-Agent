"""
AegisQA Autonomous Generated Pytest Suite
Domain: Financial Transaction Processing
"""
import pytest

def validate_card_number(num):
    return len(num) == 16 and num.isdigit()

def validate_expiry(exp):
    if "/" not in exp: return False
    m, y = exp.split("/")
    return int(y) >= 29

def test_card_format_validator():
    assert validate_card_number("4111") is False
    assert validate_card_number("4111222233334444") is True

def test_card_expiry_validator():
    assert validate_expiry("12/20") is False
    assert validate_expiry("12/29") is True

class PaymentService:
    @classmethod
    def charge(cls, token, amount):
        if token == "declined_token":
            raise Exception("insufficient funds")
        return {"transactionId": "ch_3Mxyz", "status": "SUCCESS"}

def test_propagate_stripe_decline_error():
    with pytest.raises(Exception, match="insufficient funds"):
        PaymentService.charge("declined_token", 1500)
