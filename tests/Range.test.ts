import { describe, it, expect } from "vitest";
import { Range } from "../src/Range";

describe("Domain - Range Value Object", () => {
  it("should create valid range", () => {
    const range = new Range("A1", "E10");
    expect(range.toString()).toBe("A1:E10");
  });

  it("should reject invalid cell references", () => {
    expect(() => new Range("1A", "E10")).toThrow();
    expect(() => new Range("A1", "invalid")).toThrow();
  });
});
