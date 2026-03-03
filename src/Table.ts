import { Range } from "./Range";

// Domain Aggregate - Table
export interface TableRow {
  cells: (string | number | boolean | null)[];
}

export class Table {
  readonly name: string;
  readonly range: Range;
  readonly rows: TableRow[];

  constructor(name: string, range: Range, rows: TableRow[]) {
    this.name = name;
    this.range = range;
    this.rows = rows;
  }

  toJSON() {
    return {
      name: this.name,
      range: this.range.toString(),
      rows: this.rows.map(r => r.cells),
    };
  }
}
