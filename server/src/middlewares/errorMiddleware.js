import { ApiError } from '../exeptions/api.error.js';

export const errorMiddleware = (error, req, res, _next) => {
  if (error instanceof ApiError) {
    res.status(error.status).send({
      message: error.message,
      errors: error.errors,
    });

    return;
  }

  // Log unexpected errors (DB, SMTP, etc.) for debugging
  console.error(error);

  res.status(500);

  res.send({
    message: 'Server error',
  });
};
