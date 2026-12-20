import { Prisma } from "@prisma/client";
import HttpError from "../utils/HttpError.js";

// Turns any error into a consistent JSON response:
// { success: false, error: { message, details? } }
// eslint-disable-next-line no-unused-vars
export default function errorHandler(err, req, res, next) {
  let status = 500;
  let message = "Something went wrong on the server.";
  let details;

  if (err instanceof HttpError) {
    ({ status, message, details } = err);
  } else if (err.type === "entity.parse.failed") {
    // express.json() could not parse the request body.
    status = 400;
    message = "Request body must be valid JSON.";
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      // Unique constraint failed, e.g. an email or game title that already exists.
      status = 409;
      message = "A record with these values already exists.";
      details = { fields: err.meta?.target };
    } else if (err.code === "P2025") {
      // Record to update or delete was not found.
      status = 404;
      message = "Record not found.";
    }
  }

  // Log unexpected errors for debugging, but never send internals to the client.
  if (status === 500) console.error(err);

  res.status(status).json({
    success: false,
    error: details === undefined ? { message } : { message, details },
  });
}
