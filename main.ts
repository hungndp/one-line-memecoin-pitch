// The One-Line Memecoin Pitch — make.fun bounty entry, v1.
// Writes one original memecoin pitch (gate: 1-160 chars, one sentence)
// to entry.txt (no trailing newline) and prints it to stdout. Node 22.
//
// v1 line (137 chars, 85.6% of the 160 gate): DingDongCoin pays 2 cents
// per doorbell ring; neighbour Dave exploits it (412 rings since Tuesday)
// and the twist costs the speaker his dog, who now answers to Dave.
// Tier B batch grade (gemini-3.5-flash, gemini-l1-batch.md): C1a ranked
// 1st of 4, FIX-FIRST with one micro-edit applied verbatim — "rung it"
// became "rung my bell" so the exploited object is unmistakable.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const COIN = "DingDongCoin";
const SETUP = `${COIN} pays 2 cents per doorbell ring, `;
const DAVE_EXPLOIT = "so my neighbour Dave has rung my bell 412 times since Tuesday ";
const PUNCH = "and my dog now answers to him.";

const LINE = SETUP + DAVE_EXPLOIT + PUNCH;
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const GATE = { minChars: 1, maxChars: 160, outFile: "entry.txt" } as const;

/** Code-point count, the way the sealed scorer counts an emoji as one. */
function charCount(text: string): number {
  return [...text].length;
}

/** Sentences are counted by terminal periods; the line has exactly one. */
function sentenceCount(text: string): number {
  return [...text].filter((ch) => ch === ".").length;
}

function audit(text: string): number {
  const n = charCount(text);
  if (n < GATE.minChars || n > GATE.maxChars) {
    throw new Error(`line is ${n} chars, gate is ${GATE.minChars}-${GATE.maxChars}`);
  }
  if (text !== text.trim() || text.includes("\n")) {
    throw new Error("line must be one clean sentence with no stray whitespace");
  }
  if (sentenceCount(text) !== 1 || !text.endsWith(".")) {
    throw new Error("line must be exactly one sentence");
  }
  if (!text.startsWith(COIN)) {
    throw new Error("line must open on the invented coin name");
  }
  if (!text.endsWith(PUNCH)) {
    throw new Error("line must close on the twist phrase");
  }
  return n;
}

function writeEntry(text: string): number {
  mkdirSync(OUT_DIR, { recursive: true });
  const outPath = join(OUT_DIR, GATE.outFile);
  writeFileSync(outPath, text, { encoding: "utf-8" });
  const back = readFileSync(outPath, { encoding: "utf-8" });
  if (back !== text) {
    throw new Error("read-back mismatch on entry.txt");
  }
  return Buffer.byteLength(text, "utf-8");
}

function report(text: string, chars: number, bytes: number): void {
  process.stdout.write(`${text}\n(${chars} chars, ${bytes} bytes)\n`);
}

function main(): void {
  const n = audit(LINE);
  const bytes = writeEntry(LINE);
  report(LINE, n, bytes);
}

main();
