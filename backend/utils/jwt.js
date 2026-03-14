const jwt = require('jsonwebtoken');

const sign = (payload, expiresIn) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: expiresIn || process.env.JWT_EXPIRES_IN || '7d' });

const verify = (token) =>
  jwt.verify(token, process.env.JWT_SECRET);

module.exports = { sign, verify };
