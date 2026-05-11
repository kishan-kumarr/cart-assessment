export type ErrorCode = 'BAD_REQUEST' | 'NOT_FOUND' | 'CONTEXT_EXPIRED' | 'INTERNAL';

export type AppError = Error & {
  code: ErrorCode;
  status: number;
};

export function appError(code: ErrorCode, message: string, status: number): AppError {
  return Object.assign(new Error(message), { code, status });
}

export function badRequest(message: string): AppError {
  return appError('BAD_REQUEST', message, 400);
}

export function notFound(message: string): AppError {
  return appError('NOT_FOUND', message, 404);
}

export function contextExpired(): AppError {
  return appError('CONTEXT_EXPIRED', 'cart context has expired', 409);
}

export function toHttpError(error: unknown): AppError {
  if (isAppError(error)) {
    return error;
  }

  return appError('INTERNAL', 'unexpected server error', 500);
}

function isAppError(error: unknown): error is AppError {
  return error instanceof Error && 'code' in error && 'status' in error;
}
