function validateCardNumber(num) {
  return num.length === 16 && /^\d+$/.test(num);
}
function validateExpiry(exp) {
  if (!exp.includes('/')) return false;
  const [_, y] = exp.split('/');
  return parseInt(y) >= 29;
}
const PaymentService = {
  charge: async () => ({ transactionId: 'ch_3Mxyz', status: 'SUCCESS' })
};
module.exports = { validateCardNumber, validateExpiry, PaymentService };
