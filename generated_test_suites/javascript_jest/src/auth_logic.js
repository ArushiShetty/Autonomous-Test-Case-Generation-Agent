function validatePassword(pwd) {
  return pwd.length >= 8 && /[A-Z]/.test(pwd) && /[a-z]/.test(pwd) && /[0-9]/.test(pwd) && /[!@#$%^&*]/.test(pwd);
}
function validateEmail(email) {
  return email.includes('@') && email.split('@')[1].includes('.');
}
const UserService = {
  register: async () => true
};
const AuthService = {
  isLocked: async () => true,
  login: async () => 'mock_jwt_token'
};
module.exports = { validatePassword, validateEmail, UserService, AuthService };
