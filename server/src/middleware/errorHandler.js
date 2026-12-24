import AppError from '../utils/AppError.js';

export default function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    next(error);
    return;
  }

  let statusCode = error instanceof AppError ? error.statusCode : 500;
  let message = error.message;
  let details = error.details;

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Model validation failed.';
    details = Object.values(error.errors).map(({ path, message: issue }) => ({ path, message: issue }));
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'A supplied identifier or value is invalid.';
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'A record with a unique value already exists.';
  } else if (error.status === 400 && error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Request body contains invalid JSON.';
  } else if (error.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large.';
  }

  if (statusCode < 400 || statusCode > 599) statusCode = 500;
  if (statusCode >= 500) {
    message = 'Internal server error.';
    details = undefined;
  }

  console.error('API request failed.', {
    method: request.method,
    path: request.path,
    statusCode,
    name: error.name,
    ...(statusCode >= 500 ? { message: error.message, stack: error.stack } : {}),
  });

  response.status(statusCode).json({
    status: 'error',
    message,
    ...(details ? { details } : {}),
  });
}
