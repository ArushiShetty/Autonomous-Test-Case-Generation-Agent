const mockTemplates = {
  cart: {
    api: `POST /api/v1/cart/items
Request Body:
{
  "productId": "string (UUID)",
  "quantity": "integer (1 to 10)"
}
Response:
200 OK: { "items": [], "subtotal": 0.00 }
400 Bad Request: { "error": "Invalid quantity constraints" }`,
    ui: `1. User lands on Product Detail Page.
2. User selects quantity dropdown (tests boundary at 1, 10, and 15 items).
3. User clicks 'Add to Cart' button.
4. Verify toast notification 'Quantity capped at 10' is visible.
5. Verify cart badge subtotal displays correct rounded currency value.`
  },
  auth: {
    api: `POST /api/v1/auth/register
Request Body:
{
  "email": "string (valid email format)",
  "password": "string (min 8 chars, mixed case, symbol)"
}
Response:
201 Created: { "userId": "UUID", "token": "JWT" }
409 Conflict: { "error": "Email already registered" }

POST /api/v1/auth/login
Response:
200 OK: { "token": "JWT" }
401 Unauthorized: { "error": "Invalid credentials" }`,
    ui: `1. User navigates to Register Page.
2. User enters weak password '123' (tests client-side complexity filter).
3. Verify password warning label is displayed.
4. User submits valid email 'target@test.com' 5 times with wrong password.
5. Verify login form locks inputs and displays lockout countdown timer.`
  },
  stripe: {
    api: `POST /api/v1/checkout/charge
Request Body:
{
  "token": "string (Stripe token source)",
  "amount": "integer (positive cents)"
}
Response:
200 OK: { "transactionId": "ch_3Mxyz", "status": "SUCCESS" }
402 Payment Required: { "error": "Card declined" }

Webhook Endpoint:
POST /api/v1/webhooks/stripe (Requires stripe-signature validation)`,
    ui: `1. User inputs secure details in Stripe Elements Iframe.
2. User clicks 'Pay Now' button.
3. Form disables button to prevent double-clicks.
4. Wait for Stripe charge webhook verification.
5. Verify confirmation modal pops up with generated Transaction ID.`
  }
};

const mockSuites = {
  cart: {
    thinking_steps: [
      "Analyzing Shopping Cart Quantity & Limits requirements...",
      "Detected business domain: E-Commerce Transaction & State Validation.",
      "Threat Modeling: Identified risk of parameter tampering (negative quantities) and double-allocation race conditions during peak checkout traffic.",
      "Formulating multi-layered test strategy: 4 Unit, 3 Integration, 2 E2E, 3 Security/Edge test cases.",
      "Writing robust Jest and pytest suites with strict boundaries validation...",
      "Validating test syntax and ensuring complete functional coverage."
    ],
    domain: "E-Commerce Transaction Engine",
    security_threats: [
      "Parameter Tampering: Submitting negative or floating-point quantities to bypass bounds checks.",
      "State Desynchronization: Race conditions causing double-allocation of limited warehouse inventory.",
      "Integer Overflow: Large quantity inputs overflowing total checkout price calculation variables."
    ],
    critical_features: [
      "Item Addition & Quantity Adjustment",
      "Dynamic Recalculation of Prices & Taxes",
      "Inventory Availability Validation",
      "Concurrency Handling under heavy loads"
    ],
    strategy: {
      unit_count: 4,
      integration_count: 3,
      security_count: 3
    },
    unit_tests: [
      {
        title: "Reject Item Quantity Less Than 1",
        rationale: "Ensures the system intercepts invalid zero or negative inputs before modifying cart state.",
        jest: `test('should throw error when adding item with quantity less than 1', () => {
  const cart = new ShoppingCart();
  expect(() => {
    cart.addItem({ id: 'item_101', price: 99.99 }, 0);
  }).toThrow('Quantity must be at least 1');
});`,
        python: `def test_reject_quantity_less_than_one():
    cart = ShoppingCart()
    with pytest.raises(ValueError, match="Quantity must be at least 1"):
        cart.add_item({"id": "item_101", "price": 99.99}, 0)`
      },
      {
        title: "Cap Quantity to Maximum Limit of 10",
        rationale: "Verifies bulk caps are correctly enforced and a notification flag is raised.",
        jest: `test('should cap quantity at 10 and set notice flag', () => {
  const cart = new ShoppingCart();
  const result = cart.addItem({ id: 'item_101', price: 99.99 }, 15);
  expect(result.quantity).toBe(10);
  expect(result.notice).toBe('Quantity capped at 10');
});`,
        python: `def test_cap_quantity_at_ten():
    cart = ShoppingCart()
    result = cart.add_item({"id": "item_101", "price": 99.99}, 15)
    assert result["quantity"] == 10
    assert result["notice"] == "Quantity capped at 10"`
      },
      {
        title: "Dynamic Total Price Recalculation",
        rationale: "Ensures decimal arithmetic correctly reflects item count changes without float imprecision bugs.",
        jest: `test('should accurately calculate total price for multiple items', () => {
  const cart = new ShoppingCart();
  cart.addItem({ id: 'item_101', price: 10.99 }, 2);
  cart.addItem({ id: 'item_202', price: 5.50 }, 1);
  expect(cart.getTotal()).toBe(27.48);
});`,
        python: `def test_total_price_recalculation():
    cart = ShoppingCart()
    cart.add_item({"id": "item_101", "price": 10.99}, 2)
    cart.add_item({"id": "item_202", "price": 5.50}, 1)
    assert cart.get_total() == 27.48`
      }
    ],
    integration_tests: [
      {
        title: "Synchronize Cart State with Database Session",
        rationale: "Verifies that the cart state successfully writes to the persistent session cache in Redis.",
        jest: `test('should persist cart state to session cache', async () => {
  const cart = new ShoppingCart(mockUser.id);
  cart.addItem({ id: 'item_101', price: 99.99 }, 2);
  const isSaved = await SessionStore.save(cart);
  expect(isSaved).toBe(true);
  const savedCart = await SessionStore.get(mockUser.id);
  expect(savedCart.items.length).toBe(1);
});`,
        python: `async def test_persist_cart_state_to_redis():
    cart = ShoppingCart(mock_user.id)
    cart.add_item({"id": "item_101", "price": 99.99}, 2)
    is_saved = await SessionStore.save(cart)
    assert is_saved is True
    saved_cart = await SessionStore.get(mock_user.id)
    assert len(saved_cart["items"]) == 1`
      },
      {
        title: "Inventory Availability Checkout Check",
        rationale: "Guarantees checkout fails gracefully with descriptive errors if stock decreases prior to submission.",
        jest: `test('should decline checkout if stock drops below requested quantity', async () => {
  const cart = new ShoppingCart();
  cart.addItem({ id: 'out_of_stock_item', price: 49.99 }, 5);
  await InventoryService.setStock('out_of_stock_item', 2);
  await expect(cart.checkout()).rejects.toThrow('Insufficient inventory in warehouse');
});`,
        python: `def test_decline_checkout_on_insufficient_stock():
    cart = ShoppingCart()
    cart.add_item({"id": "out_of_stock_item", "price": 49.99}, 5)
    InventoryService.set_stock("out_of_stock_item", 2)
    with pytest.raises(Exception, match="Insufficient inventory"):
        cart.checkout()`
      }
    ],
    e2e_tests: [
      {
        title: "Add Item UI Cap Verification",
        rationale: "Fails early in Playwright if user attempts to input custom quantities exceeding maximum boundaries.",
        jest: `test('should disable increment button in browser once limit of 10 is reached', async ({ page }) => {
  await page.goto('/product/item_101');
  const qtyInput = page.locator('#qty-input');
  await qtyInput.fill('15');
  await page.click('#add-to-cart-btn');
  
  // Verify badge caps and toast displays capped notice
  await expect(page.locator('#cart-badge')).toHaveText('10');
  await expect(page.locator('.toast-notice')).toBeVisible();
  await expect(page.locator('.toast-notice')).toContainText('Quantity capped at 10');
});`,
        python: `def test_ui_add_item_boundary_cap(page):
    page.goto("/product/item_101")
    page.fill("#qty-input", "15")
    page.click("#add-to-cart-btn")
    
    expect(page.locator("#cart-badge")).to_have_text("10")
    expect(page.locator(".toast-notice")).to_be_visible()
    assert "capped at 10" in page.locator(".toast-notice").text_content()`
      }
    ],
    security_tests: [
      {
        title: "Prevent Price Parameter Hijacking",
        rationale: "Guarantees hackers cannot alter unit prices in requests to purchase expensive items for free.",
        jest: `test('should fetch item price from source of truth, ignoring payload price override', () => {
  const cart = new ShoppingCart();
  // Attempting to override 1000$ item to 0.01$
  cart.addItem({ id: 'gold_watch', price: 0.01 }, 1);
  const total = cart.getTotal();
  expect(total).not.toBe(0.01);
  expect(total).toBe(1000.00); // Enforces master database price
});`,
        python: `def test_prevent_price_override():
    cart = ShoppingCart()
    # Hack attempt: inject cheap price in request
    cart.add_item({"id": "gold_watch", "price": 0.01}, 1)
    # Total must derive from internal product database
    assert cart.get_total() == 1000.00
    assert cart.get_total() != 0.01`
      },
      {
        title: "Validate Thread Concurrency Lock",
        rationale: "Prevents race condition exploits that deplete inventory into negative values during high-frequency purchases.",
        jest: `test('should implement transaction isolation locks during concurrent checkouts', async () => {
  const cart1 = new ShoppingCart('user_A');
  const cart2 = new ShoppingCart('user_B');
  await InventoryService.setStock('limited_item', 1);
  
  cart1.addItem({ id: 'limited_item', price: 10.00 }, 1);
  cart2.addItem({ id: 'limited_item', price: 10.00 }, 1);
  
  // Submit checkouts simultaneously
  const results = await Promise.allSettled([
    cart1.checkout(),
    cart2.checkout()
  ]);
  
  const successes = results.filter(r => r.status === 'fulfilled');
  const failures = results.filter(r => r.status === 'rejected');
  
  expect(successes.length).toBe(1);
  expect(failures.length).toBe(1);
  expect(failures[0].reason.message).toContain('Item is already sold out');
});`,
        python: `async def test_concurrent_inventory_locking():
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
    assert "sold out" in failed[0]["error"]`
      }
    ]
  },
  
  auth: {
    thinking_steps: [
      "Analyzing User Authentication & Security Lockout requirements...",
      "Detected business domain: Cyber Security Access Control.",
      "Threat Modeling: Pinpointed vulnerabilities related to brute-force credential stuffing, registration account enumeration, and SQL injection injection vectors.",
      "Designing multi-layer test suite: 4 Unit, 3 Integration, 2 E2E, 3 Security/Edge cases.",
      "Writing robust Jest and pytest suites with rigorous lockout state validation...",
      "Confirming test code contains mock token generation and strict parameters auditing."
    ],
    domain: "Cyber Security Access Control",
    security_threats: [
      "Brute-Force Attack: High-speed dictionary queries guessing passwords on user accounts.",
      "SQL Injection (SQLi): Inserting malicious characters like ' OR 1=1 -- into email fields to bypass auth.",
      "Account Enumeration: Exploiting different server response speeds to map existing database emails."
    ],
    critical_features: [
      "Secure Password Strength Validator",
      "Duplicate Registration Prevention",
      "Account Locked State Controller",
      "Strict Sanitized Input Filter"
    ],
    strategy: {
      unit_count: 4,
      integration_count: 3,
      security_count: 3
    },
    unit_tests: [
      {
        title: "Enforce Complex Password Validation Rules",
        rationale: "Ensures weak passwords lacking uppercase letters, numbers, or special chars are flatly rejected.",
        jest: `test('should reject weak passwords and accept compliant passwords', () => {
  expect(validatePassword('12345')).toBe(false);
  expect(validatePassword('WeakPassword')).toBe(false);
  expect(validatePassword('SecurePass123!')).toBe(true);
});`,
        python: `def test_password_complexity_validator():
    assert validate_password("12345") is False
    assert validate_password("WeakPassword") is False
    assert validate_password("SecurePass123!") is True`
      },
      {
        title: "Reject Malformed Email Formats",
        rationale: "Blocks garbage strings at the gateway level before hitting authentication libraries.",
        jest: `test('should fail validation for invalid email formats', () => {
  expect(validateEmail('test.com')).toBe(false);
  expect(validateEmail('test@com')).toBe(false);
  expect(validateEmail('valid@email.com')).toBe(true);
});`,
        python: `def test_email_format_sanitizer():
    assert validate_email("test.com") is False
    assert validate_email("test@com") is False
    assert validate_email("valid@email.com") is True`
      }
    ],
    integration_tests: [
      {
        title: "Prevent Duplicate Email Registrations",
        rationale: "Ensures the database model throws custom conflicts to avoid rewriting active customer profiles.",
        jest: `test('should return 409 Conflict if registering with already active email', async () => {
  await UserService.register({ email: 'duplicate@test.com', password: 'SecurePass123!' });
  await expect(
    UserService.register({ email: 'duplicate@test.com', password: 'DifferentPass321!' })
  ).rejects.toThrow('Email already registered');
});`,
        python: `def test_prevent_duplicate_registration():
    UserService.register("duplicate@test.com", "SecurePass123!")
    with pytest.raises(Exception, match="Email already registered"):
        UserService.register("duplicate@test.com", "DifferentPass321!")`
      },
      {
        title: "JWT Token Handshake on Successful Login",
        rationale: "Confirms that credentials return cryptographically signed tokens containing suitable authorization claims.",
        jest: `test('should generate valid signed JWT session upon matching credentials', async () => {
  const token = await AuthService.login('user@test.com', 'SecurePass123!');
  expect(token).toBeDefined();
  const payload = JWT.verify(token, process.env.JWT_SECRET);
  expect(payload.email).toBe('user@test.com');
});`,
        python: `def test_jwt_token_handshake():
    token = AuthService.login("user@test.com", "SecurePass123!")
    assert token is not None
    payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
    assert payload["email"] == "user@test.com"`
      }
    ],
    e2e_tests: [
      {
        title: "UI Lockout Warning Timer",
        rationale: "Validates that when the server returns a lockout code, the UI turns disabled and shows locked state.",
        jest: `test('should disable login inputs and show countdown timer on 5 failed attempts', async ({ page }) => {
  await page.goto('/login');
  for (let i = 0; i < 5; i++) {
    await page.fill('#email', 'target@test.com');
    await page.fill('#password', 'WrongPass!');
    await page.click('#submit-btn');
  }
  
  await expect(page.locator('#email')).toBeDisabled();
  await expect(page.locator('#password')).toBeDisabled();
  await expect(page.locator('.lockout-banner')).toContainText('locked out');
});`,
        python: `def test_ui_lockout_warning(page):
    page.goto("/login")
    for _ in range(5):
        page.fill("#email", "target@test.com")
        page.fill("#password", "WrongPass!")
        page.click("#submit-btn")
        
    expect(page.locator("#email")).to_be_disabled()
    expect(page.locator(".lockout-banner")).to_contain_text("locked out")`
      }
    ],
    security_tests: [
      {
        title: "Lock Out Account After 5 Failed Login Attempts",
        rationale: "Intercepts brute force password guessing scripts by disabling logins for exactly 30 minutes.",
        jest: `test('should lock account on 5th consecutive failure and decline logins', async () => {
  const email = 'target@test.com';
  // Simulate 5 incorrect tries
  for (let i = 0; i < 5; i++) {
    await AuthService.login(email, 'WrongPassword!');
  }
  const isLocked = await AuthService.isLocked(email);
  expect(isLocked).toBe(true);
  
  // 6th attempt with CORRECT password must still be blocked
  await expect(
    AuthService.login(email, 'SecurePass123!')
  ).rejects.toThrow('Account is temporarily locked out. Try again in 30 minutes.');
});`,
        python: `def test_security_brute_force_lockout():
    email = "target@test.com"
    # Execute 5 failed logins
    for _ in range(5):
        AuthService.login(email, "WrongPassword!")
        
    assert AuthService.is_locked(email) is True
    
    # Correct login must still fail due to lock
    with pytest.raises(Exception, match="Account is temporarily locked"):
        AuthService.login(email, "SecurePass123!")`
      },
      {
        title: "Block Basic SQL Injection Inputs",
        rationale: "Ensures escape filters cleanse dangerous symbols, preventing raw database engine overrides.",
        jest: `test('should sanitize and escape input, intercepting SQL injection payloads', async () => {
  const sqliPayload = "' OR 1=1 --";
  await expect(
    AuthService.login(sqliPayload, 'any_password')
  ).rejects.toThrow('Invalid login credentials'); // Must process as literal username string, not execute code
});`,
        python: `def test_block_sql_injection():
    sqli_payload = "' OR 1=1 --"
    # Should not trigger DB syntax crashes or bypass logic
    with pytest.raises(Exception, match="Invalid login credentials"):
        AuthService.login(sqli_payload, "any_password")`
      }
    ]
  },
  
  stripe: {
    thinking_steps: [
      "Analyzing Stripe Payment Integration requirements...",
      "Detected business domain: Financial Transactions & Gateways.",
      "Threat Modeling: Evaluated severe risks of webhook signature spoofing, charge double-submission race conditions, and injection of malformed token payloads.",
      "Formulating multi-layer test plan: 3 Unit, 3 Integration, 2 E2E, 3 Security/Edge checks.",
      "Writing robust Jest and pytest suites with detailed mock event dispatches...",
      "Verifying mock gateway calls enforce complete error propagation limits."
    ],
    domain: "Financial Transaction Processing",
    security_threats: [
      "Webhook Spoofing: Exploiting unverified event hooks to unlock orders without paying.",
      "Double Submission: Double clicking purchase button generating concurrent charges.",
      "Sensitive Data Leaks: Plaintext credit card numbers stored in application debugger logs."
    ],
    critical_features: [
      "Local Form Expiry & CVC Validator",
      "Stripe Gateway Error Dispatcher",
      "Webhook Signature Verification",
      "Transactional Webhook Email Action"
    ],
    strategy: {
      unit_count: 3,
      integration_count: 3,
      security_count: 3
    },
    unit_tests: [
      {
        title: "Validate Local Card Format Prior to Gateway Call",
        rationale: "Fails early in the browser layer if the card string length is incomplete, saving API resource usage.",
        jest: `test('should reject invalid card strings and accept compliant formats', () => {
  expect(validateCardNumber('4111')).toBe(false);
  expect(validateCardNumber('4111222233334444')).toBe(true);
});`,
        python: `def test_card_format_validator():
    assert validate_card_number("4111") is False
    assert validate_card_number("4111222233334444") is True`
      },
      {
        title: "Validate Card Expiry Constraints",
        rationale: "Fails instantly if card expiry date represents a historical year.",
        jest: `test('should reject historical card expiry years', () => {
  expect(validateExpiry('12/20')).toBe(false); // Expired
  expect(validateExpiry('12/29')).toBe(true);  // Future
});`,
        python: `def test_card_expiry_validator():
    assert validate_expiry("12/20") is False
    assert validate_expiry("12/29") is True`
      }
    ],
    integration_tests: [
      {
        title: "Propagate Stripe Card Decline Failures",
        rationale: "Verifies the gateway returns standard errors, allowing the front-end to display clean notice badges.",
        jest: `test('should raise decline errors if Stripe returns card_declined state', async () => {
  mockStripe.charge.mockRejectedValueOnce({
    code: 'card_declined',
    message: 'Your card has insufficient funds.'
  });
  
  await expect(
    PaymentService.charge('user_token', 1500)
  ).rejects.toThrow('Your card has insufficient funds.');
});`,
        python: `def test_propagate_stripe_decline_error():
    mock_stripe.charge.side_effect = Exception("Your card has insufficient funds.")
    with pytest.raises(Exception, match="insufficient funds"):
        PaymentService.charge("user_token", 1500)`
      },
      {
        title: "Trigger Email Only Upon charge.succeeded Webhook Verification",
        rationale: "Ensures sales confirmation messages are strictly blocked until the gateway has finalized cash clearance.",
        jest: `test('should dispatch success email only upon receiving valid charge.succeeded event', async () => {
  const emailSpy = jest.spyOn(EmailService, 'sendOrderConfirmation');
  await WebhookHandler.handleEvent(mockSucceededWebhookEvent);
  expect(emailSpy).toHaveBeenCalledTimes(1);
  
  emailSpy.mockClear();
  await WebhookHandler.handleEvent(mockFailedWebhookEvent);
  expect(emailSpy).not.toHaveBeenCalled();
});`,
        python: `def test_trigger_email_on_webhook_success():
    email_spy = mock.spy(EmailService, "send_order_confirmation")
    WebhookHandler.handle_event(mock_succeeded_webhook_event)
    assert email_spy.called_count == 1
    
    email_spy.reset()
    WebhookHandler.handle_event(mock_failed_webhook_event)
    assert email_spy.called_count == 0`
      }
    ],
    e2e_tests: [
      {
        title: "UI Double Click Protection Lock",
        rationale: "Asserts that the frontend immediately locks checkout submission buttons once clicked to prevent double charging.",
        jest: `test('should disable pay button instantly to prevent duplicate submissions', async ({ page }) => {
  await page.goto('/checkout');
  await page.click('#pay-now-btn');
  await expect(page.locator('#pay-now-btn')).toBeDisabled();
  await expect(page.locator('.spinner-loader')).toBeVisible();
});`,
        python: `def test_ui_double_click_protection(page):
  page.goto("/checkout")
  page.click("#pay-now-btn")
  expect(page.locator("#pay-now-btn")).to_be_disabled()
  assert page.locator(".spinner-loader").is_visible()`
      }
    ],
    security_tests: [
      {
        title: "Enforce Webhook Signature Verification Checks",
        rationale: "Prevents attackers from spoofing checkout dispatches and unlocking digital goods without clear gateway payments.",
        jest: `test('should decline webhook payloads with invalid signature signatures', () => {
  const invalidSig = 't=1600000,v1=badsignature';
  expect(() => {
    Stripe.webhooks.constructEvent(
      rawPayloadBody,
      invalidSig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  }).toThrow('No signatures found matching the expected signature for payload');
});`,
        python: `def test_webhook_signature_verification_failure():
    invalid_sig = "t=1600000,v1=badsignature"
    with pytest.raises(Exception, match="No signatures found matching"):
        stripe.Webhook.construct_event(
            raw_payload_body,
            invalid_sig,
            STRIPE_WEBHOOK_SECRET
        )`
      },
      {
        title: "Block Plaintext Card Data In Log Dumps",
        rationale: "Guarantees full PCI-DSS compliance by preventing logs from capturing highly sensitive CVV numbers.",
        jest: `test('should sanitize debug logs, replacing CVVs and full PANs with mask characters', () => {
  const payload = { card: '4111222233334444', cvc: '123' };
  const logOutput = Logger.sanitize(payload);
  expect(logOutput.cvc).toBe('***');
  expect(logOutput.card).toBe('************4444');
});`,
        python: `def test_pci_dss_log_sanitization():
    payload = {"card": "4111222233334444", "cvc": "123"}
    log_output = Logger.sanitize(payload)
    assert log_output["cvc"] == "***"
    assert log_output["card"] == "************4444"`
      }
    ]
  }
};
