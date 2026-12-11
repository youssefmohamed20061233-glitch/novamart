const { ZodError } = require('zod');
const ApiError = require('../utils/ApiError');

function formatZodIssues(issues) {
  return issues.map((issue) => ({
    field: issue.path.join('.') || 'body',
    message: issue.message,
  }));
}

const validateBody = (schema) => (req, _res, next) => {
  try {
    req.body = schema.parse(req.body);
    next();
  } catch (err) {
    if (err instanceof ZodError) {
      return next(new ApiError(400, 'Validation failed', formatZodIssues(err.issues)));
    }
    return next(err);
  }
};

const validateQuery = (schema) => (req, _res, next) => {
  try {
    req.query = schema.parse(req.query);
    next();
  } catch (err) {
    if (err instanceof ZodError) {
      return next(new ApiError(400, 'Invalid query parameters', formatZodIssues(err.issues)));
    }
    return next(err);
  }
};

module.exports = { validateBody, validateQuery };
