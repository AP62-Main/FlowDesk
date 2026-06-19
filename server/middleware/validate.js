/**
 * validate.js (Middleware)
 * Joi validation middleware factory.
 * Validates req.body, req.query, or req.params against a Joi schema.
 */

/**
 * validate - Returns an Express middleware that validates the request against a Joi schema
 * @param {object} schema - Joi schema object
 * @param {string} source - Where to validate: 'body' | 'query' | 'params' (default: 'body')
 * @returns {Function} Express middleware
 *
 * @example
 * const createClientSchema = Joi.object({ name: Joi.string().required() });
 * router.post('/', protect, validate(createClientSchema), createClient);
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,       // Collect ALL errors, not just the first
      allowUnknown: false,     // Reject unknown fields
      stripUnknown: true,      // Remove unknown fields from the validated value
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message.replace(/['"]/g, ''),
      }));

      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    // Replace req[source] with sanitized/validated value
    req[source] = value;
    next();
  };
};

module.exports = validate;
