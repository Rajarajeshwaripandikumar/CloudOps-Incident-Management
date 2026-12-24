import AppError from '../utils/AppError.js';

export default function notFound(request, _response, next) {
  next(new AppError(`Route ${request.method} ${request.path} was not found.`, 404));
}
