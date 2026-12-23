import type { components } from "../../../generated/shop";
export type Schemas = components["schemas"];
export type ApiErrorBody = Schemas["ApiError"];
export interface ApiError extends Error {
  status: number;
  retryAfter: string | null;
  data: ApiErrorBody | Schemas["QuoteRevision"] | null;
}
