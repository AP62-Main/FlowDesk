/**
 * generateToken.js
 * JWT sign and verify helpers for access tokens and refresh tokens.
 */

const jwt = require('jsonwebtoken');

/**
 * Generate a signed JWT access token
 * @param {string|object} payload - Data to embed in token (typically { id, role })
 * @returns {string} Signed JWT string
 */
const generateAccessToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

/**
 * Generate a signed refresh token
 * @param {string|object} payload - Data to embed in token
 * @returns {string} Signed refresh JWT string
 */
const generateRefreshToken = (payload) => {
  return jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: '30d',
  });
};

/**
 * Verify an access token
 * @param {string} token - JWT string to verify
 * @returns {object} Decoded payload
 * @throws Will throw if token is invalid or expired
 */
const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

/**
 * Verify a refresh token
 * @param {string} token - JWT string to verify
 * @returns {object} Decoded payload
 * @throws Will throw if token is invalid or expired
 */
const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
};

/**
 * Generate a short-lived token for email verification or password reset
 * @param {string} payload - Simple string payload (e.g. user ID)
 * @param {string} expiresIn - Expiry string e.g. '1h', '10m'
 * @returns {string} Signed JWT
 */
const generateShortLivedToken = (payload, expiresIn = '1h') => {
  return jwt.sign({ id: payload }, process.env.JWT_SECRET, { expiresIn });
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  generateShortLivedToken,
};
