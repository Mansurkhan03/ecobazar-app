export interface PaginatedResponse<T> {
  items: T[];
  total: number;
}
export interface ApiError extends Error {
  status: number;
  retryAfter: string | null;
  data: {
    code?: string;
    violations?: { propertyPath: string; message: string }[];
  } | null;
}
