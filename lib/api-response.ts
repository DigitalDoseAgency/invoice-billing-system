/**
 * Shared helpers for building consistent JSON API responses.
 *
 * Every handler should return through one of these helpers so that
 * consumers always receive the same envelope shape:
 *
 *   Success  →  { success: true,  data: T,      message?: string }
 *   Error    →  { success: false, error: string, details?: unknown }
 */

type SuccessPayload<T> = {
  success: true;
  message?: string;
  data: T;
};

type ErrorPayload = {
  success: false;
  error: string;
  details?: unknown;
};

/** 2xx success response. */
export function successResponse<T>(
  data: T,
  options: { message?: string; status?: number } = {}
): Response {
  const { message, status = 200 } = options;
  const body: SuccessPayload<T> = { success: true, data };
  if (message) body.message = message;
  return Response.json(body, { status });
}

/** 4xx / 5xx error response. */
export function errorResponse(
  error: string,
  options: { details?: unknown; status?: number } = {}
): Response {
  const { details, status = 500 } = options;
  const body: ErrorPayload = { success: false, error };
  if (details !== undefined) body.details = details;
  return Response.json(body, { status });
}
