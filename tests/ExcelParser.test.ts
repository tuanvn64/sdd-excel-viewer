import { describe, it, expect } from "vitest";
import { ExcelParser } from "../src/ExcelParser";

describe("Infrastructure - Excel Parser", () => {
  it("should detect table with 2+ rows and 60% fill rate", () => {
    const sheetData = {
      name: "Sheet1",
      rows: [
        ["H1", "H2", "H3", "H4"],
        ["V1", "V2", "V3", "V4"],
        ["V5", "V6", "V7", "V8"],
      ],
    };

    const { tables, notes } = ExcelParser.parse(sheetData);

    expect(tables.length).toBe(1);
    expect(tables[0].name).toBe("Sheet1_Table1");
    expect(tables[0].rows.length).toBe(3);
  });

  it("should reject rows with <60% fill rate", () => {
    const sheetData = {
      name: "Sheet1",
      rows: [
        ["H1", null, null, null],
        ["V1", null, null, null],
      ],
    };

    const { tables, notes } = ExcelParser.parse(sheetData);

    // Fill rate = 2/8 = 25% < 60%, should not be a table
    expect(tables.length).toBe(0);
  });

  it("should handle empty rows as notes", () => {
    const sheetData = {
      name: "Sheet1",
      rows: [
        ["H1", "H2"],
        ["V1", "V2"],
        [null, "SomeNote"],
      ],
    };

    const { tables, notes } = ExcelParser.parse(sheetData);

    expect(tables.length).toBeGreaterThanOrEqual(1);
  });

  it("should fail gracefully on invalid input", () => {
    expect(() => {
      ExcelParser.parse({
        name: "Invalid",
        rows: null as any,
      });
    }).toThrow();
  });
});
