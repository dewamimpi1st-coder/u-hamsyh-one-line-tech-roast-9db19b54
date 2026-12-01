/**
 * One-Line Tech Roast — make.fun bounty entry.
 *
 * Writes exactly one line — a roast of Bluetooth pairing behaviour —
 * to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt).
 *
 * Node 22, standard library only. Deterministic, no network, no input:
 * the entry text is a constant below, guarded by a 1–139 character
 * length gate and verified by reading the file back after writing.
 *
 * The output directory is read from MAKEFUN_OUTPUT_DIR, the variable
 * the grader sets; /output is only the fallback for a local run.
 * Nothing here chmods, removes, renames or recreates the output
 * directory itself — it only writes one fresh file inside it.
 * The file itself is pinned to mode 0644 explicitly (write option
 * plus chmodSync), so the result does not depend on the caller's
 * umask: a restrictive umask must not leave entry.txt unreadable.
 */
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Bluetooth found my neighbour’s speaker in seconds but can’t see the headphones in my hand — it pairs with everyone except me.";

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

// Length gate: a one-line bounty entry is exactly one line of
// 1–139 characters, and the line must not be only whitespace.
const MIN_LENGTH = 1;
const MAX_LENGTH = 139;
if (ENTRY.length < MIN_LENGTH || ENTRY.length > MAX_LENGTH) {
  throw new Error(
    `Entry must be ${MIN_LENGTH}-${MAX_LENGTH} characters, got ${ENTRY.length}: ${JSON.stringify(ENTRY)}`,
  );
}
if (ENTRY.trim().length === 0) {
  throw new Error("Entry must not be only whitespace");
}
if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
  throw new Error("Entry must be a single line");
}

mkdirSync(OUTPUT_DIR, { recursive: true });
// Pin the file mode explicitly: the mode option only applies when
// the file is created, so chmodSync afterwards also covers a
// pre-existing entry.txt with a different mode. The directory
// itself is never chmodded.
writeFileSync(OUTPUT_FILE, ENTRY, { encoding: "utf8", mode: 0o644 });
chmodSync(OUTPUT_FILE, 0o644);

const readBack = readFileSync(OUTPUT_FILE, "utf8");
if (readBack !== ENTRY) {
  throw new Error(
    `Read-back mismatch: expected ${JSON.stringify(ENTRY)}, got ${JSON.stringify(readBack)}`,
  );
}
if (readBack.length !== ENTRY.length) {
  throw new Error(
    `Read-back length mismatch: expected ${ENTRY.length}, got ${readBack.length}`,
  );
}

console.log(`Wrote ${ENTRY.length} characters to ${OUTPUT_FILE}`);
