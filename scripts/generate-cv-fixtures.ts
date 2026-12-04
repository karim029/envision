/**
 * Writes the small real PDFs that `parseCv` tests run against:
 *   tests/fixtures/cv/text-cv.pdf      a normal exported CV (has a text layer)
 *   tests/fixtures/cv/scanned-cv.pdf   one image, no text layer (what a scanner produces)
 *   tests/fixtures/cv/password-cv.pdf  encrypted with a user password (AES-256, R5)
 *   tests/fixtures/cv/whitespace-cv.pdf  ~160 characters of text, only 80 non-whitespace
 *   tests/fixtures/cv/99-chars-cv.pdf / 100-chars-cv.pdf  the minimum-text boundary
 *
 * Built by hand (no PDF tool needed) so the bytes are reproducible. Run:
 *   npx tsx scripts/generate-cv-fixtures.ts
 */
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT_DIR = join("tests", "fixtures", "cv");

/** Assembles numbered objects into a PDF with a correct cross-reference table. */
function buildPdf(objects: string[], trailerExtra = ""): Buffer {
  let body = "%PDF-1.7\n";
  const offsets: number[] = [];
  objects.forEach((obj, i) => {
    offsets.push(Buffer.byteLength(body, "latin1"));
    body += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xrefStart = Buffer.byteLength(body, "latin1");
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    body += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R ${trailerExtra}>>\n`;
  body += `startxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(body, "latin1");
}

const stream = (dict: string, data: string) =>
  `<< ${dict} /Length ${Buffer.byteLength(data, "latin1")} >>\nstream\n${data}\nendstream`;

const catalogAndPage = (resources: string) => [
  "<< /Type /Catalog /Pages 2 0 R >>",
  "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
  `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources ${resources} /Contents 4 0 R >>`,
];

/** One page with a text layer: each string is drawn on its own line. */
function textPdf(lines: string[]): Buffer {
  const content = lines
    .map((line, i) => `BT /F1 12 Tf 72 ${720 - i * 14} Td (${line}) Tj ET`)
    .join("\n");
  return buildPdf([
    ...catalogAndPage("<< /Font << /F1 5 0 R >> >>"),
    stream("", content),
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ]);
}

function textCv(): Buffer {
  return textPdf([
    "Jane Doe - Senior Backend Engineer",
    "Experience: 6 years building payment APIs in Node.js and PostgreSQL.",
    "Led the migration of a monolith billing system to event-driven services.",
    "Skills: TypeScript, SQL, system design, mentoring junior engineers.",
  ]);
}

/** Lots of whitespace, few real characters: like page numbers on scanned pages. */
function whitespaceCv(): Buffer {
  // 40 lines of "1      2": unpdf returns ~160 characters, but only 80 that are not whitespace.
  return textPdf(Array.from({ length: 40 }, () => "1      2"));
}

/** Exactly `count` non-whitespace characters, spread over lines of 10. */
function nonWhitespaceCv(count: number): Buffer {
  const lines: string[] = [];
  for (let left = count; left > 0; left -= 10) {
    lines.push("x".repeat(Math.min(10, left)).split("").join(" "));
  }
  return textPdf(lines);
}

function scannedCv(): Buffer {
  // A 2x2 grey image stretched over the page: pixels, but no characters.
  const pixels = "\x80\x40\x40\x80";
  return buildPdf([
    ...catalogAndPage("<< /XObject << /Im0 5 0 R >> >>"),
    stream("", "q 468 0 0 648 72 72 cm /Im0 Do Q"),
    stream(
      "/Type /XObject /Subtype /Image /Width 2 /Height 2 /ColorSpace /DeviceGray /BitsPerComponent 8",
      pixels,
    ),
  ]);
}

function passwordCv(): Buffer {
  // Standard security handler, AES-256 (R5). The password hashes are random, so no
  // password (including the empty one a viewer tries first) can open it. The content
  // is never decrypted, so it doesn't need to be real ciphertext.
  // Fixed pseudo-random bytes (not crypto.randomBytes) so re-running gives identical files.
  const hex = (n: number) =>
    `<${createHash("sha512")
      .update(`envision-fixture-${n}`)
      .digest("hex")
      .slice(0, n * 2)}>`;
  const encrypt =
    "<< /Filter /Standard /V 5 /R 5 /Length 256 " +
    "/CF << /StdCF << /CFM /AESV3 /AuthEvent /DocOpen /Length 32 >> >> /StmF /StdCF /StrF /StdCF " +
    `/O ${hex(48)} /U ${hex(48)} /OE ${hex(32)} /UE ${hex(32)} /Perms ${hex(16)} /P -4 >>`;
  const id = hex(16);
  return buildPdf(
    [...catalogAndPage("<< >>"), stream("", "encrypted"), encrypt],
    `/Encrypt 5 0 R /ID [${id} ${id}] `,
  );
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, "text-cv.pdf"), textCv());
writeFileSync(join(OUT_DIR, "scanned-cv.pdf"), scannedCv());
writeFileSync(join(OUT_DIR, "password-cv.pdf"), passwordCv());
writeFileSync(join(OUT_DIR, "whitespace-cv.pdf"), whitespaceCv());
writeFileSync(join(OUT_DIR, "99-chars-cv.pdf"), nonWhitespaceCv(99));
writeFileSync(join(OUT_DIR, "100-chars-cv.pdf"), nonWhitespaceCv(100));
console.log(`Wrote 6 fixtures to ${OUT_DIR}`);
