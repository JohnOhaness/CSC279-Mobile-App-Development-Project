import HttpError from "../utils/HttpError.js";

// Validates part of the request ("body", "query" or "params") against a Zod schema.
// On success the parsed (trimmed, typed) data is stored in req.validated[source]
// (and req.body is replaced too); on failure the request stops with a 400 response.
export default function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      return next(new HttpError(400, errors[0].message, { errors }));
    }
    req.validated = { ...req.validated, [source]: result.data };
    if (source === "body") req.body = result.data;
    next();
  };
}
