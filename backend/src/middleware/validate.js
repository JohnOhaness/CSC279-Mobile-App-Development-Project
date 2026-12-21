import HttpError from "../utils/HttpError.js";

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
