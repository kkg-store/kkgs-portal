export * from "./enums";
export * from "./ai";

export type ApiErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

export interface ApiError {
  code: ApiErrorCode;
  message: string;
  details?: Record<string, unknown>;
}

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };

export type Role =
  | "SUPER_ADMIN"
  | "OWNER"
  | "MANAGER"
  | "CASHIER"
  | "PACKER"
  | "RIDER"
  | "ACCOUNTANT"
  | "CUSTOMER";

export interface ActorContext {
  userId: string;
  shopId: string;
  role: Role;
  partyId?: string | null;
  riderId?: string | null;
  staffId?: string | null;
  capabilities: string[];
}

export interface PaginatedResult<T> {
  items: T[];
  nextCursor: string | null;
  totalCount?: number;
}
