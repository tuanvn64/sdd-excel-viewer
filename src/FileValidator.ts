import { FileTooLargeError, InvalidExcelError } from "./DomainError";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
}

export class FileValidator {
  static validate(file: { name: string; size: number }): FileValidationResult {
    if (file.size > MAX_FILE_SIZE) {
      return {
        isValid: false,
        error: new FileTooLargeError().message,
      };
    }

    if (!this.isExcelFormat(file.name)) {
      return {
        isValid: false,
        error: new InvalidExcelError().message,
      };
    }

    return { isValid: true };
  }

  private static isExcelFormat(fileName: string): boolean {
    return /\.xlsx?$/.test(fileName.toLowerCase());
  }
}
