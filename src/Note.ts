import { Range } from "./Range";

// Domain Aggregate - Note
export class Note {
  readonly range: Range;
  readonly text: string;

  constructor(range: Range, text: string) {
    this.range = range;
    this.text = text;
  }

  toJSON() {
    return {
      range: this.range.toString(),
      text: this.text,
    };
  }
}
