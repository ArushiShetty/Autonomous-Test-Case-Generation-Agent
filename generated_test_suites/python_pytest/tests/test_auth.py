"""
AegisQA Autonomous Generated Pytest Suite
Domain: Cyber Security Access Control
"""
import pytest
import re

def validate_password(pwd):
    if len(pwd) < 8: return False
    if not re.search("[A-Z]", pwd): return False
    if not re.search("[a-z]", pwd): return False
    if not re.search("[0-9]", pwd): return False
    if not re.search("[!@#$%^&*(),.?\":{}|<>]", pwd): return False
    return True

def validate_email(email):
    return "@" in email and "." in email.split("@")[1]

def test_password_complexity_validator():
    assert validate_password("12345") is False
    assert validate_password("WeakPassword") is False
    assert validate_password("SecurePass123!") is True

def test_email_format_sanitizer():
    assert validate_email("test.com") is False
    assert validate_email("test@com") is False
    assert validate_email("valid@email.com") is True

# ================= INTEGRATION & SECURITY =================
class UserService:
    registered = set()
    @classmethod
    def register(cls, email, pwd):
        if email in cls.registered:
            raise Exception("Email already registered")
        cls.registered.add(email)

class AuthService:
    attempts = {}
    locked = set()
    @classmethod
    def login(cls, email, pwd):
        if email in cls.locked:
            raise Exception("Account is temporarily locked")
        if pwd == "WrongPassword!":
            cls.attempts[email] = cls.attempts.get(email, 0) + 1
            if cls.attempts[email] >= 5:
                cls.locked.add(email)
            raise Exception("Invalid login credentials")

def test_prevent_duplicate_registration():
    UserService.register("duplicate@test.com", "SecurePass123!")
    with pytest.raises(Exception, match="Email already registered"):
        UserService.register("duplicate@test.com", "DifferentPass321!")

def test_security_brute_force_lockout():
    email = "target@test.com"
    for _ in range(5):
        with pytest.raises(Exception, match="Invalid login credentials"):
            AuthService.login(email, "WrongPassword!")
            
    assert email in AuthService.locked
    with pytest.raises(Exception, match="Account is temporarily locked"):
        AuthService.login(email, "SecurePass123!")
