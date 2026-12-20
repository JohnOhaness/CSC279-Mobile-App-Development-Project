// An error with an HTTP status code. Routes throw it (e.g. new HttpError(404, "Game not found"))
// and the error handler turns it into a JSON response.
export default class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.details = details;
  }
}
