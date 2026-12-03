import { MAX_CV_BYTES, parseCv } from "@/server/services/cv-parser-service";
import { describe, expect, it } from "vitest";

describe("parseCv", () => {
  it("returns too_large when the CV is over the size limit", async () => {
    const overSizedFile = new Uint8Array(MAX_CV_BYTES + 1);
    await expect(parseCv(overSizedFile)).resolves.toEqual({
      result: "too_large",
    });
  });

  it("returns not_pdf when the file doesnt start with %PDF-", async () => {
    const fakePdf = new TextEncoder().encode("fake_pdf");
    await expect(parseCv(fakePdf)).resolves.toEqual({ result: "not_pdf" });
  });
  it("accepts a file of exactly the size limit", async () => {
    const maxSize = new Uint8Array(MAX_CV_BYTES);
    await expect(parseCv(maxSize)).resolves.toEqual({ result: "not_pdf" });
  });
  it("returns not_pdf when the file is empty", async () => {
    const emptyFile = new Uint8Array(0);
    await expect(parseCv(emptyFile)).resolves.toEqual({ result: "not_pdf" });
  });
});
