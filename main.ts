// Describe Your Ex in One Word — entry program.
// Writes exactly one word to /output/entry.txt.
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";

const ENTRY = "Unsubscribed";
const OUT_DIR = "/output";
const OUT_FILE = "/output/entry.txt";

function validateGate(text: string): void {
  if (typeof text !== "string") throw new Error("entry must be a string");
  const chars = [...text];
  if (chars.length < 1 || chars.length > 111) {
    throw new Error(`gate: entry must be 1-111 chars, got ${chars.length}`);
  }
  if (text.trim().length === 0) {
    throw new Error("gate: entry must not be only whitespace");
  }
  if (/\s/.test(text)) {
    throw new Error("gate: entry must be exactly one word (no whitespace)");
  }
  // Fail fast on invisible bytes that would corrupt the entry.
  if (text.startsWith("\uFEFF")) {
    throw new Error("gate: entry must not start with a BOM");
  }
  if (/[\u0000-\u001F\u007F]/.test(text)) {
    throw new Error("gate: entry must not contain control characters");
  }
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    throw new Error("gate: entry must round-trip as UTF-8");
  }
}

validateGate(ENTRY);

// Empty ONLY the contents of /output (never remove the mounted dir itself).
if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });
for (const name of readdirSync(OUT_DIR)) {
  rmSync(`${OUT_DIR}/${name}`, { recursive: true, force: true });
}

writeFileSync(OUT_FILE, ENTRY, "utf8");

// sha256 read-back verification.
const written = readFileSync(OUT_FILE, "utf8");
if (written !== ENTRY) {
  throw new Error("read-back mismatch: entry.txt does not hold exactly the entry");
}
const hash = createHash("sha256").update(written, "utf8").digest("hex");
console.log(`wrote ${OUT_FILE}: ${[...ENTRY].length} chars, sha256 ${hash}`);
