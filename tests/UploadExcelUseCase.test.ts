import { describe, it, expect } from "vitest";
import { UploadExcelUseCase } from "../src/UploadExcelUseCase";

describe("Application - Upload Excel Use Case", () => {
  const useCase = new UploadExcelUseCase();

  it("should accept valid Excel file and return sheet", () => {
    const input = {
      file: {
        name: "test.xlsx",
        size: 1024 * 100,
        buffer: Buffer.from([]),
      },
    };

    const result = useCase.execute(input);

    expect("success" in result && result.success).toBe(true);
    if ("success" in result && result.success) {
      expect(result.sheet).toBeDefined();
    }
  });

  it("should reject file over 10MB", () => {
    const input = {
      file: {
        name: "test.xlsx",
        size: 1024 * 1024 * 11,
        buffer: Buffer.from([]),
      },
    };

    const result = useCase.execute(input);

    expect("error" in result).toBe(true);
    if ("error" in result) {
      expect(result.error.code).toBe("FILE_TOO_LARGE");
    }
  });

  it("should reject invalid file format", () => {
    const input = {
      file: {
        name: "test.txt",
        size: 1024,
        buffer: Buffer.from([]),
      },
    };

    const result = useCase.execute(input);

    expect("error" in result).toBe(true);
    if ("error" in result) {
      expect(result.error.code).toBe("INVALID_EXCEL");
    }
  });
});
