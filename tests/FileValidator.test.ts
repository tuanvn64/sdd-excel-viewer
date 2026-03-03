import { describe, it, expect } from "vitest";
import { FileValidator } from "../src/FileValidator";

describe("Infrastructure - File Validator", () => {
  it("should accept valid Excel file under 10MB", () => {
    const result = FileValidator.validate({
      name: "test.xlsx",
      size: 1024 * 100, // 100KB
    });
    expect(result.isValid).toBe(true);
  });

  it("should reject files over 10MB", () => {
    const result = FileValidator.validate({
      name: "test.xlsx",
      size: 1024 * 1024 * 11, // 11MB
    });
    expect(result.isValid).toBe(false);
    expect(result.error).toContain("10MB");
  });

  it("should reject non-Excel files", () => {
    const result = FileValidator.validate({
      name: "test.txt",
      size: 1024,
    });
    expect(result.isValid).toBe(false);
    expect(result.error).toContain("Excel");
  });

  it("should accept .xls files", () => {
    const result = FileValidator.validate({
      name: "test.xls",
      size: 1024,
    });
    expect(result.isValid).toBe(true);
  });
});
