const jwt = require('jsonwebtoken');

const generateToken = (user) => jwt.sign(
  { userId: user.id, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: '1d' }
);

module.exports = generateToken;