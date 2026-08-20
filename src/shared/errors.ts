/**
 * Domain & Application Error classes for Minimart Sonloc.
 * Uses structured error codes and human-friendly Vietnamese messages.
 * Source of truth: docs/architecture.md §11.2
 */

export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code: string = "APP_ERROR", statusCode: number = 400) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = "Bạn cần đăng nhập để thực hiện thao tác này.") {
    super(message, "UNAUTHORIZED", 401);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = "Bạn không có quyền thực hiện thao tác này.") {
    super(message, "FORBIDDEN", 403);
    this.name = "ForbiddenError";
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = "Không tìm thấy dữ liệu yêu cầu.") {
    super(message, "NOT_FOUND", 404);
    this.name = "NotFoundError";
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, "VALIDATION_ERROR", 422);
    this.name = "ValidationError";
  }
}

export class BusinessRuleError extends AppError {
  constructor(message: string, code: string = "BUSINESS_RULE_ERROR") {
    super(message, code, 400);
    this.name = "BusinessRuleError";
  }
}
