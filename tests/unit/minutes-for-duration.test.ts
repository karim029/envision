import { minutesForDuration } from "@/server/services/session-service";
import { describe, expect, it } from "vitest";

describe("minutesforDuration", () => {
  it("rounds a partial minute up", () => {
    expect(minutesForDuration(130)).toBe(3);
  });

  it("returns 0 for 0 seconds calls", () => {
    expect(minutesForDuration(0)).toBe(0);
  });
  it("throws when a negative number is in the input", () => {
    expect(() => minutesForDuration(-1)).toThrow();
  });
  it("returns 1 for 60 seconds", () => {
    expect(minutesForDuration(60)).toBe(1);
  });
  it("returns 2 for 61 seconds", () => {
    expect(minutesForDuration(61)).toBe(2);
  });
  it("returns 1 for 1 second", () => {
    expect(minutesForDuration(1)).toBe(1);
  });
  it("throws when the parameter is NaN", () => {
    expect(() => minutesForDuration(1 / 0)).toThrow();
  });
});
