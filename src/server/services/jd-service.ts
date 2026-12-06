export const MIN_JD_CHARS = 300;
export const MAX_JD_CHARS = 10000;

export type JdValidationResult =
  | { result: "too_long" }
  | { result: "too_short" }
  | { result: "validated"; text: string };

export function validateJd(jdText: string): JdValidationResult {
  const nonWhitespace = jdText.replace(/\s/g, "");
  if (jdText.length > MAX_JD_CHARS) {
    return { result: "too_long" };
  }
  if (nonWhitespace.length < MIN_JD_CHARS) {
    return { result: "too_short" };
  }
  return { result: "validated", text: jdText };
}
