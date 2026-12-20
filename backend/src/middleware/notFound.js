import HttpError from "../utils/HttpError.js";

// Runs when no route matched the request.
export default function notFound(req, res, next) {
  next(new HttpError(404, `Route ${req.method} ${req.originalUrl} not found`));
}
