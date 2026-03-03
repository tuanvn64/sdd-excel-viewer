// Application Layer - Use Cases
import { ExcelSheet } from "./ExcelSheet";
import { FileValidator } from "./FileValidator";
import { ExcelParser, RawSheetData } from "./ExcelParser";
import { ErrorHandler, ErrorResponse } from "./ErrorHandler";
import {
  FileTooLargeError,
  InvalidExcelError,
  ParseFailedError,
} from "./DomainError";

export interface UploadExcelUseCaseInput {
  file: {
    name: string;
    size: number;
    buffer: Buffer;
  };
}

export type UploadExcelUseCaseOutput =
  | { success: true; sheet: ExcelSheet }
  | ErrorResponse;

export class UploadExcelUseCase {
  execute(input: UploadExcelUseCaseInput): UploadExcelUseCaseOutput {
    try {
      // Validate file
      const validation = FileValidator.validate({
        name: input.file.name,
        size: input.file.size,
      });

      if (!validation.isValid) {
        if (validation.error?.includes("10MB")) {
          throw new FileTooLargeError();
        }
        throw new InvalidExcelError();
      }

      // Parse Excel (mock implementation - in real scenario would use xlsx library)
      const sheetData = this.parseExcelBuffer(input.file.buffer);

      const { tables, notes } = ExcelParser.parse(sheetData);
      const sheet = new ExcelSheet(sheetData.name, tables, notes);

      return { success: true, sheet };
    } catch (error) {
      return ErrorHandler.handleError(error);
    }
  }

  private parseExcelBuffer(buffer: Buffer): RawSheetData {
    // This is a simplified mock. In production, would use xlsx library.
    // For now, return minimal valid structure
    return {
      name: "Sheet1",
      rows: [
        ["Header1", "Header2", "Header3"],
        ["Value1", "Value2", "Value3"],
      ],
    };
  }
}
