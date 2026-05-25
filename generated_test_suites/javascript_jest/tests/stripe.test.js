// AegisQA Jest Suite: Financial Transaction Processing
const { validateCardNumber, validateExpiry, PaymentService } = require('../src/stripe_logic');

describe('Stripe Unit Tests', () => {
  test('should reject invalid card strings and accept compliant formats', () => {
    expect(validateCardNumber('4111')).toBe(false);
    expect(validateCardNumber('4111222233334444')).toBe(true);
  });

  test('should reject historical card expiry years', () => {
    expect(validateExpiry('12/20')).toBe(false);
    expect(validateExpiry('12/29')).toBe(true);
  });
});
