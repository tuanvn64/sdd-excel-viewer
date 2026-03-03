import { describe, it, expect } from "vitest";
import { Table, TableRow } from "../src/Table";
import { Range } from "../src/Range";

describe("Domain - Table Aggregate", () => {
  it("should create table with rows", () => {
    const range = new Range("A1", "C3");
    const rows: TableRow[] = [
      { cells: ["Header1", "Header2", "Header3"] },
      { cells: ["Value1", "Value2", "Value3"] },
      { cells: ["Value4", "Value5", "Value6"] },
    ];
    const table = new Table("TestTable", range, rows);

    expect(table.name).toBe("TestTable");
    expect(table.rows.length).toBe(3);
  });

  it("should serialize to JSON", () => {
    const range = new Range("A1", "B2");
    const rows: TableRow[] = [
      { cells: ["H1", "H2"] },
      { cells: ["V1", "V2"] },
    ];
    const table = new Table("Table1", range, rows);
    const json = table.toJSON();

    expect(json.name).toBe("Table1");
    expect(json.range).toBe("A1:B2");
    expect(json.rows.length).toBe(2);
  });
});
