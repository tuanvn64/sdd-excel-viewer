import { Table, TableRow } from "./Table";
import { Note } from "./Note";
import { Range } from "./Range";
import { ParseFailedError } from "./DomainError";

export interface RawSheetData {
  name: string;
  rows: (string | number | boolean | null)[][];
}

export class ExcelParser {
  /**
   * Parse Excel sheet data and extract tables and notes
   * Table definition: ≥2 consecutive rows with equal column count, ≥60% fill rate
   */
  static parse(sheetData: RawSheetData): { tables: Table[]; notes: Note[] } {
    try {
      const tables: Table[] = [];
      const notes: Note[] = [];
      const processedRows = new Set<number>();

      // Scan through rows to find table candidates
      for (let i = 0; i < sheetData.rows.length; i++) {
        if (processedRows.has(i)) continue;

        const tableCandidate = this.findTableAt(sheetData.rows, i);
        if (tableCandidate) {
          const { startRow, endRow, cols, data, colStart, colEnd } =
            tableCandidate;

          // Mark rows as processed
          for (let r = startRow; r <= endRow; r++) {
            processedRows.add(r);
          }

          // Create table
          const range = new Range(
            this.cellRef(startRow, colStart),
            this.cellRef(endRow, colEnd)
          );
          const tableName = `${sheetData.name}_Table${tables.length + 1}`;
          const table = new Table(tableName, range, data);
          tables.push(table);
        }
      }

      // Remaining cells become notes
      for (let i = 0; i < sheetData.rows.length; i++) {
        if (!processedRows.has(i)) {
          const row = sheetData.rows[i];
          const text = row.filter(v => v !== null && v !== "").join(" | ");
          if (text.trim()) {
            const range = new Range(
              this.cellRef(i, 0),
              this.cellRef(i, row.length - 1)
            );
            notes.push(new Note(range, text));
          }
        }
      }

      return { tables, notes };
    } catch (error) {
      throw new ParseFailedError(
        `Failed to parse: ${error instanceof Error ? error.message : "unknown error"}`
      );
    }
  }

  private static findTableAt(
    rows: (string | number | boolean | null)[][],
    startRow: number
  ) {
    if (startRow >= rows.length) return null;

    const firstRow = rows[startRow];
    const colCount = firstRow.length;

    // Find consecutive rows with same column count
    let endRow = startRow;
    for (
      let i = startRow + 1;
      i < rows.length && rows[i].length === colCount;
      i++
    ) {
      endRow = i;
    }

    // Need at least 2 rows
    if (endRow - startRow < 1) return null;

    // Check fill rate ≥ 60%
    let filledCells = 0;
    let totalCells = 0;
    for (let i = startRow; i <= endRow; i++) {
      for (let j = 0; j < colCount; j++) {
        const cell = rows[i][j];
        if (cell !== null && cell !== "") filledCells++;
        totalCells++;
      }
    }

    const fillRate = totalCells > 0 ? filledCells / totalCells : 0;
    if (fillRate < 0.6) return null;

    // Find actual column range (skip empty leading/trailing columns)
    let colStart = 0;
    let colEnd = colCount - 1;

    // Trim trailing empty columns
    while (colEnd > colStart) {
      let isEmpty = true;
      for (let i = startRow; i <= endRow; i++) {
        if (rows[i][colEnd] !== null && rows[i][colEnd] !== "") {
          isEmpty = false;
          break;
        }
      }
      if (!isEmpty) break;
      colEnd--;
    }

    // Create table rows
    const data: TableRow[] = [];
    for (let i = startRow; i <= endRow; i++) {
      const cells = rows[i].slice(colStart, colEnd + 1);
      data.push({ cells });
    }

    return { startRow, endRow, cols: colCount, data, colStart, colEnd };
  }

  private static cellRef(row: number, col: number): string {
    const colLetter = this.colToLetter(col);
    return `${colLetter}${row + 1}`;
  }

  private static colToLetter(col: number): string {
    let letter = "";
    while (col >= 0) {
      letter = String.fromCharCode(65 + (col % 26)) + letter;
      col = Math.floor(col / 26) - 1;
    }
    return letter;
  }
}
