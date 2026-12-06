import {
  MAX_JD_CHARS,
  MIN_JD_CHARS,
  validateJd,
} from "@/server/services/jd-service";
import { describe, expect, it } from "vitest";

describe("validateJd", () => {
  it("returns too_short when the JD has fewer than the minimum non-whitespace characters", () => {
    const shortJd = "a".repeat(MIN_JD_CHARS - 1);
    expect(validateJd(shortJd)).toEqual({ result: "too_short" });
  });
  it("returns validated at exactly the minimum boundary", () => {
    const minJd = "a".repeat(MIN_JD_CHARS);
    expect(validateJd(minJd)).toEqual({
      result: "validated",
      text: minJd,
    });
  });
  it("returns too_long one character over the maximum", () => {
    const longJd = "a".repeat(MAX_JD_CHARS + 1);
    expect(validateJd(longJd)).toEqual({ result: "too_long" });
  });
  it("returns validated at exactly the maximum boundary", () => {
    const maxJd = "a".repeat(MAX_JD_CHARS);
    expect(validateJd(maxJd)).toEqual({
      result: "validated",
      text: maxJd,
    });
  });
  it("returns too_short when the JD is only whitespace", () => {
    const emptyJd = " ".repeat(MIN_JD_CHARS + 100);
    expect(validateJd(emptyJd)).toEqual({ result: "too_short" });
  });
  it("returns too_long when whitespace pushes it over the maximum", () => {
    const longJd = "a".repeat(MIN_JD_CHARS) + " ".repeat(MAX_JD_CHARS);
    expect(validateJd(longJd)).toEqual({ result: "too_long" });
  });
});
