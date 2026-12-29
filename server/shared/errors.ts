// server/shared/errors.ts
export type FieldErrors = Record<string, string>;

/** An expected failure whose message is safe to show to the person. */
export class AppError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fields: FieldErrors = {},
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  constructor(message: string, field?: string) {
    super(422, message, field ? { [field]: message } : {});
  }
}
export class UnauthorizedError extends AppError {
  constructor(message = "برای ادامه وارد شوید.") {
    super(401, message);
  }
}
export class ForbiddenError extends AppError {
  constructor(message = "به این بخش دسترسی ندارید.") {
    super(403, message);
  }
}
export class NotFoundError extends AppError {
  constructor(message = "موردی با این مشخصات پیدا نشد.") {
    super(404, message);
  }
}
export class ConflictError extends AppError {
  constructor(message: string, field?: string) {
    super(409, message, field ? { [field]: message } : {});
  }
}
export class PayloadTooLargeError extends AppError {
  constructor(message = "حجم درخواست بیش از حد مجاز است.", field?: string) {
    super(413, message, field ? { [field]: message } : {});
  }
}
export class TooManyRequestsError extends AppError {
  constructor(
    message: string,
    readonly retryAfterSeconds: number,
  ) {
    super(429, message);
  }
}
