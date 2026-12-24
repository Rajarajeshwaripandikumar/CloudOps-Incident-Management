import AppError from '../utils/AppError.js';

export default function validateRequest(schema) {
  return (request, _response, next) => {
    const result = schema.safeParse({
      body: request.body,
      params: request.params,
      query: request.query,
    });

    if (!result.success) {
      next(new AppError('Request validation failed.', 400, result.error.issues));
      return;
    }

    request.validated = result.data;
    next();
  };
}
