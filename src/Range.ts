// Domain Value Objects - Range
export class Range {
  readonly start: string;
  readonly end: string;

  constructor(start: string, end: string) {
    if (!this.isValidCell(start) || !this.isValidCell(end)) {
      throw new Error(`Invalid cell reference: ${start} or ${end}`);
    }
    this.start = start;
    this.end = end;
  }

  private isValidCell(cell: string): boolean {
    return /^[A-Z]+\d+$/.test(cell);
  }

  toString(): string {
    return `${this.start}:${this.end}`;
  }
}
