import { MAX_CV_BYTES, parseCv } from "@/server/services/cv-parser-service";
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

function readFixture(pdfName: string) {
  const buffer = readFileSync("tests/fixtures/cv/" + pdfName);
  return new Uint8Array(buffer);
}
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

  it("returns parsed with the text when the PDF has a text layer", async () => {
    const bytes = readFixture("text-cv.pdf");
    await expect(parseCv(bytes)).resolves.toEqual({
      result: "parsed",
      text: expect.stringContaining("Jane Doe"),
    });
  });

  it("returns scanned pdf when the PDF has no text layer", async () => {
    const bytes = readFixture("scanned-cv.pdf");
    await expect(parseCv(bytes)).resolves.toEqual({ result: "scanned_pdf" });
  });

  it("returns scanned_pdf when the text is mostly whitespace", async () => {
    // ~160 characters come back, but only 80 of them are not whitespace.
    const bytes = readFixture("whitespace-cv.pdf");
    await expect(parseCv(bytes)).resolves.toEqual({ result: "scanned_pdf" });
  });

  it("returns scanned_pdf when there are 99 non-whitespace characters", async () => {
    const bytes = readFixture("99-chars-cv.pdf");
    await expect(parseCv(bytes)).resolves.toEqual({ result: "scanned_pdf" });
  });

  it("returns parsed when there are exactly 100 non-whitespace characters", async () => {
    const bytes = readFixture("100-chars-cv.pdf");
    await expect(parseCv(bytes)).resolves.toEqual({
      result: "parsed",
      text: expect.any(String),
    });
  });

  it("returns password_protected when the PDF needs a password to open", async () => {
    const bytes = readFixture("password-cv.pdf");
    await expect(parseCv(bytes)).resolves.toEqual({
      result: "password_protected",
    });
  });

  it("returns corrupted when the PDF is cut off mid-file", async () => {
    // A real PDF truncated after its header: starts with %PDF- but can't be read.
    const bytes = readFixture("text-cv.pdf").slice(0, 120);
    await expect(parseCv(bytes)).resolves.toEqual({ result: "corrupted" });
  });

  it("leaves the caller\'s bytes untouched", async () => {
    const bytes = readFixture("text-cv.pdf");
    const originalLength = bytes.length;
    await parseCv(bytes);
    expect(bytes.length).toBe(originalLength);
  });
});
