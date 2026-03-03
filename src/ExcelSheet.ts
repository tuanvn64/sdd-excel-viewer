import { Table } from "./Table";
import { Note } from "./Note";

// Domain Aggregate - ExcelSheet
export class ExcelSheet {
  readonly sheetName: string;
  readonly tables: Table[];
  readonly notes: Note[];

  constructor(sheetName: string, tables: Table[], notes: Note[]) {
    this.sheetName = sheetName;
    this.tables = tables;
    this.notes = notes;
  }

  toJSON() {
    return {
      sheetName: this.sheetName,
      tables: this.tables.map(t => t.toJSON()),
      notes: this.notes.map(n => n.toJSON()),
    };
  }
}
