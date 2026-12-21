import { Prisma } from "@prisma/client";
import HttpError from "../utils/HttpError.js";

// eslint-disable-next-line no-unused-vars
export default function errorHandler(err, req, res, next) {
  let status = 500;
  let message = "Something went wrong on the server.";
  let details;

  if (err instanceof HttpError) {
    ({ status, message, details } = err);
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Request body must be valid JSON.";
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      status = 409;
      message = "A record with these values already exists.";
      details = { fields: err.meta?.target };
    } else if (err.code === "P2025") {
      status = 404;
      message = "Record not found.";
    }
  }

  if (status === 500) console.error(err);

  res.status(status).json({
    success: false,
    error: details === undefined ? { message } : { message, details },
  });
}
