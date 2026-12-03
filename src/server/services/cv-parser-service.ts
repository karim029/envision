export const MAX_CV_BYTES = 2 * 1024 * 1024;

export type ParseCvResult =
  | { result: "too_large" }
  | { result: "not_pdf" }
  | { result: "corrupted" }
  | { result: "password_protected" }
  | { result: "scanned_pdf" }
  | { result: "parsed"; text: string };

export async function parseCv(bytes: Uint8Array): Promise<ParseCvResult> {
  throw new Error("TODO:implement");
}
