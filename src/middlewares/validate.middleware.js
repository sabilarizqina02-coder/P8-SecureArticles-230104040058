// src/middlewares/validate.middleware.js
/**
 * Generic validate middleware (Joi-like)
 * Expect schema.validate({ body, params, query }, options) => { error, value }
 *
 * Usage:
 *   const validate = require('../middlewares/validate.middleware');
 *   router.post('/', validate(myJoiSchema), handler);
 */

module.exports = function validate(schema) {
  return (req, res, next) => {
    // Defensive: ensure schema exists and has validate function
    if (!schema || typeof schema.validate !== "function") {
      console.error(
        "[validate.middleware] schema is missing or invalid:",
        schema
      );
      return res.status(500).json({
        success: false,
        message: "Server validation configuration error",
        cid: req.correlationId,
      });
    }

    const options = {
      abortEarly: false,
      allowUnknown: true,
      stripUnknown: true,
    };

    let result;
    try {
      result = schema.validate(
        { body: req.body, params: req.params, query: req.query },
        options
      );
    } catch (err) {
      // If schema.validate throws (non Joi-like behaviour), surface it for debugging
      console.error("[validate.middleware] validate threw an error:", err);
      return next(err);
    }

    const { error, value } = result || {};

    if (error) {
      return res.status(422).json({
        success: false,
        message: "Validation error",
        details: error.details
          ? error.details.map((d) => d.message)
          : [error.message],
        cid: req.correlationId,
      });
    }

    // Merge validated values safely back into req
    // Ensure req.body/params/query exist before assigning
    if (value && value.body) {
      req.body = req.body || {};
      Object.assign(req.body, value.body);
    }
    if (value && value.params) {
      req.params = req.params || {};
      Object.assign(req.params, value.params);
    }
    if (value && value.query) {
      req.query = req.query || {};
      Object.assign(req.query, value.query);
    }

    // Also keep the validated object for controllers if preferred
    req.validated = value || {};

    return next();
  };
};
