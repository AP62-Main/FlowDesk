/**
 * asyncHandler - Wraps async route handlers to automatically catch errors
 * and forward them to Express's global error handler via next().
 *
 * @param {Function} fn - The async controller function to wrap
 * @returns {Function} Express middleware function
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
