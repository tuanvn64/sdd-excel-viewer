// Domain Value Objects - SheetCell
export interface SheetCell {
  row: number;
  col: number;
  value: string | number | boolean | null;
}
