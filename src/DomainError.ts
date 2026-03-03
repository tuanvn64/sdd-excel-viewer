// Domain Errors
export abstract class DomainError extends Error {
  abstract readonly code: string;
  abstract readonly message: string;

  constructor(message: string) {
    super(message);
    Object.setPrototypeOf(this, DomainError.prototype);
  }
}

export class FileTooLargeError extends DomainError {
  readonly code = "FILE_TOO_LARGE";
  readonly message = "File exceeds maximum size of 10MB";
}

export class InvalidExcelError extends DomainError {
  readonly code = "INVALID_EXCEL";
  readonly message = "File is not a valid Excel format";
}

export class ParseFailedError extends DomainError {
  readonly code = "PARSE_FAILED";
  readonly message = "Failed to parse Excel file";
}
