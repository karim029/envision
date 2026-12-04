import { extractText } from "unpdf";

export const MAX_CV_BYTES = 2 * 1024 * 1024;
const MIN_CV_TEXT_CHARS = 100;
const PDF_IDENTIFIER = "%PDF-";
export type ParseCvResult =
  | { result: "too_large" }
  | { result: "not_pdf" }
  | { result: "corrupted" }
  | { result: "password_protected" }
  | { result: "scanned_pdf" }
  | { result: "parsed"; text: string };

export async function parseCv(bytes: Uint8Array): Promise<ParseCvResult> {
  if (bytes.length > MAX_CV_BYTES) {
    return { result: "too_large" };
  }
  const pdfIdentifier = new TextDecoder().decode(bytes.slice(0, 5));
  if (pdfIdentifier !== PDF_IDENTIFIER) {
    return { result: "not_pdf" };
  }
  try {
    const { text } = await extractText(bytes.slice(), { mergePages: true });
    const nonWhitespace = text.replace(/\s/g, "");

    if (nonWhitespace.length < MIN_CV_TEXT_CHARS) {
      return { result: "scanned_pdf" };
    }
    return { result: "parsed", text: text };
  } catch (error: unknown) {
    if (error instanceof Error && error.name === "PasswordException") {
      return { result: "password_protected" };
    }
    return {
      result: "corrupted",
    };
  }
}
