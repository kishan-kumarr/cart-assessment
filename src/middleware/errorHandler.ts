import type { NextFunction, Request, Response } from 'express';
import { toHttpError } from '../errors.js';

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'route not found' } });
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (isJsonParseError(error)) {
    res.status(400).json({ error: { code: 'BAD_REQUEST', message: 'request body must be valid JSON' } });
    return;
  }

  const httpError = toHttpError(error);
  res.status(httpError.status).json({
    error: {
      code: httpError.code,
      message: httpError.message,
    },
  });
}

function isJsonParseError(error: unknown): boolean {
  return error instanceof SyntaxError && 'body' in error;
}
