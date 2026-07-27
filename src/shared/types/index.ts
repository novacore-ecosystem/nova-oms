export interface ApiError {
  code: string;
  message: string;
  status: number;
  /** The envelope's `details` field, forwarded as-is — shape depends on `code` (e.g. `{ insufficients: string[] }` for insufficient-stock, "500"). */
  details?: unknown;
}

/**
 * Insufficient-stock rejections (Add Cart, Update Cart Quantity, Create Order — all backed by
 * the same `InsufficientAmountException`/`ExceptionFactory.InsufficientStock`) carry this shape
 * in `ApiError.details`. Checked structurally rather than by hardcoding `code === '500'`, so it
 * doesn't silently stop matching if the backend's message-code string ever changes.
 */
export function getInsufficientStockVariationIds(error: unknown): string[] | null {
  if (typeof error !== 'object' || error === null || !('details' in error)) return null;
  const details = (error as { details?: unknown }).details;
  if (
    typeof details !== 'object' ||
    details === null ||
    !('insufficients' in details) ||
    !Array.isArray((details as { insufficients: unknown }).insufficients)
  ) {
    return null;
  }
  return (details as { insufficients: unknown[] }).insufficients.filter(
    (id): id is string => typeof id === 'string',
  );
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
}

export interface CursorResult<T> {
  items: T[];
  nextCursor: string | null;
}

export type SortDirection = 'asc' | 'desc';
