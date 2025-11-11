import { HTTP_STATUS } from '../config/constants.js';
import { errorResponse } from '../utils/response.js';

/**
 * Validate request using Joi schema
 */
export const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false, // Return all errors
      stripUnknown: true, // Remove unknown keys
    });

    if (error) {
      const errorMessage = error.details
        .map((detail) => detail.message)
        .join(', ');

      return errorResponse(res, HTTP_STATUS.VALIDATION_ERROR, errorMessage);
    }

    // Replace req.body with validated value
    req.body = value;
    next();
  };
};

/**
 * Validate query parameters
 */
export const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorMessage = error.details
        .map((detail) => detail.message)
        .join(', ');

      return errorResponse(res, HTTP_STATUS.VALIDATION_ERROR, errorMessage);
    }

    req.query = value;
    next();
  };
};

/**
 * Validate params
 */
export const validateParams = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.params, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorMessage = error.details
        .map((detail) => detail.message)
        .join(', ');

      return errorResponse(res, HTTP_STATUS.VALIDATION_ERROR, errorMessage);
    }

    req.params = value;
    next();
  };
};
