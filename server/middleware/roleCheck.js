/**
 * roleCheck.js (Middleware)
 * Role-based access control middleware factory.
 * Use after the `protect` middleware.
 */

/**
 * authorize - Restricts route access to specific roles
 * @param {...string} roles - Allowed roles (e.g., 'freelancer', 'admin')
 * @returns {Function} Express middleware
 *
 * @example
 * router.delete('/:id', protect, authorize('admin'), deleteUser);
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized — please log in',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied — role '${req.user.role}' is not permitted to perform this action`,
      });
    }

    next();
  };
};

/**
 * isFreelancer - Shorthand middleware: allows only freelancers
 */
const isFreelancer = authorize('freelancer', 'admin');

/**
 * isAdmin - Shorthand middleware: allows only admins
 */
const isAdmin = authorize('admin');

/**
 * isClient - Shorthand middleware: allows only clients
 */
const isClient = authorize('client', 'admin');

module.exports = { authorize, isFreelancer, isAdmin, isClient };
