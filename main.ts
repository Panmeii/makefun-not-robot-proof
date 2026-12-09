// makefun-not-robot-proof
// Entry for "Funniest I'm Not a Robot Proof Wins" (make.fun).
// Writes one single-sentence proof of humanity to entry.txt, then
// re-reads the file and verifies it against the competition gate:
// 1-250 characters, at most 25 words, exactly one sentence.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry line: a concrete, specific, slightly embarrassing human habit.
// Apologizing out loud to a machine, then checking whether it forgave you,
// is the kind of irrational guilt only a person performs.
const ENTRY =
  "I once apologized out loud to my laptop after slamming it shut, then opened it again to check if it forgave me.";

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function countSentences(text: string): number {
  // One sentence = exactly one terminal mark (., ! or ?) at the very end.
  const trimmed = text.trim();
  const terminators = trimmed.match(/[.!?]/g) ?? [];
  return terminators.length;
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY + "\n", "utf8");

  // --- Original verification stage (agent-authored) ---
  // Re-read what was actually written and hold it to the gate.
  const written = readFileSync(outPath, "utf8");
  const body = written.trim();
  const chars = [...body].length;
  const words = countWords(body);
  const sentences = countSentences(body);

  const failures: string[] = [];
  if (written !== ENTRY + "\n") failures.push("entry.txt bytes differ from the entry");
  if (chars < 1 || chars > 250) failures.push(`character count ${chars} outside 1-250`);
  if (words > 25) failures.push(`word count ${words} exceeds 25`);
  if (words < 1) failures.push("entry is empty");
  if (sentences !== 1) failures.push(`expected exactly 1 sentence, found ${sentences}`);
  if (body !== ENTRY) failures.push("entry body differs from the intended line");

  // Parent revision: independent word count (regex match instead of split)
  // must agree with countWords, and the line must keep its human anchor —
  // the first-person apology that proves a person, not a script, wrote it.
  const wordsByMatch = (body.match(/\S+/g) ?? []).length;
  if (wordsByMatch !== words) failures.push(`word counts disagree: split=${words} match=${wordsByMatch}`);
  if (!/\bapologized\b/i.test(body)) failures.push("entry lost its human anchor (apologized)");

  if (failures.length > 0) {
    console.error("VERIFICATION FAILED:");
    for (const f of failures) console.error(` - ${f}`);
    process.exit(1);
  }

  console.log(`OK: entry.txt verified — ${chars} characters, ${words} words, 1 sentence.`);
  console.log(body);
}

main();
