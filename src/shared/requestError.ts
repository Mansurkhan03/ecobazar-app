import type { ApiError } from "./api/types";
export function requestError(value: unknown): Error & Partial<ApiError> {
  return value instanceof Error
    ? value
    : new Error("Request failed. Please try again.");
}
