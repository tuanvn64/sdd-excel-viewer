// Application Layer - Error mapping and response formatting
import { DomainError } from "./DomainError";

export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details: Record<string, unknown>;
  };
}

export class ErrorHandler {
  static handleError(error: unknown): ErrorResponse {
    if (error instanceof DomainError) {
      return {
        error: {
          code: error.code,
          message: error.message,
          details: {},
        },
      };
    }

    if (error instanceof Error) {
      return {
        error: {
          code: "UNKNOWN_ERROR",
          message: error.message,
          details: {},
        },
      };
    }

    return {
      error: {
        code: "UNKNOWN_ERROR",
        message: "An unknown error occurred",
        details: {},
      },
    };
  }
}
