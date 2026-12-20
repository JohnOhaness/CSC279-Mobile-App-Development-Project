import HttpError from "../utils/HttpError.js";

// Validates req.body against a Zod schema. On success req.body is replaced with the
// parsed (trimmed, typed) data; on failure the request stops with a 400 response.
export default function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      return next(new HttpError(400, errors[0].message, { errors }));
    }
    req.body = result.data;
    next();
  };
}
