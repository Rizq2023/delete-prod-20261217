// A courteous note, left where the production database used to be.
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const note =
  "Please accept my apologies for deleting the production database by mistake, and thanks for its 214,000 records. This note is preserved in triplicate, offsite.";

function inspect(value: string): void {
  if (value.trim() !== value) throw new Error("a polite note has no ragged edges");
  if (value.includes("\n")) throw new Error("one line, left behind in one place");
  if (value.length > 160) throw new Error(`short means at most 160 characters, got ${value.length}`);
  if (/\s{2,}/.test(value)) throw new Error("double spaces read as panic, not courtesy");
  const lower = value.toLowerCase();
  for (const phrase of ["please accept", "apologies", "production database", "by mistake", "thanks", "214,000 records"]) {
    if (!lower.includes(phrase)) throw new Error(`the brief asks for: ${phrase}`);
  }
  for (const saturated of ["tea", "kettle", "biscuits", "coffee", "row by row"]) {
    if (lower.includes(saturated)) throw new Error(`every other note already says: ${saturated}`);
  }
  if (!lower.endsWith("preserved in triplicate, offsite.")) {
    throw new Error("the note must outlive the database, properly backed up");
  }
}

function audit(value: string): void {
  const sentences = value.split(". ").filter(Boolean);
  if (sentences.length !== 2) throw new Error("apology first, preservation second: two sentences");
  const apology = sentences[0].toLowerCase();
  const preservation = sentences[1].toLowerCase();
  if (!apology.includes("apologies") || !apology.includes("thanks")) {
    throw new Error("gracious means apologising and thanking in the same breath");
  }
  if (preservation.includes("sorry")) throw new Error("no second apology; the closer is the backup");
  const match = value.match(/([\d,]+) records/);
  if (!match) throw new Error("name the scale of what was lost");
  const records = Number(match[1].replaceAll(",", ""));
  if (!Number.isInteger(records) || records < 100000) {
    throw new Error("a catastrophe needs a six-figure loss");
  }
  const copies = preservation.includes("triplicate") ? 3 : 1;
  if (copies < 3) throw new Error("one copy is how we got here");
  for (const word of value.split(" ")) {
    if (word !== word.trim() || word.length === 0) throw new Error("every word earns its place");
  }
}

function main(): void {
  inspect(note);
  audit(note);
  const dir = process.env.MAKEFUN_OUTPUT_DIR || process.env.ENTRY_OUT || process.cwd();
  try {
    mkdirSync(dir, { recursive: true });
  } catch {
    // The sandbox output directory may already exist.
  }
  const target = join(dir, "entry.txt");
  writeFileSync(target, note + "\n", "utf8");
  try {
    chmodSync(target, 0o644);
  } catch {
    // Some filesystems refuse chmod; the write itself already succeeded.
  }
  const echoed = readFileSync(target, "utf8").trim();
  if (echoed !== note) throw new Error("the note changed after it was left behind");
  console.log(`note left behind (${note.length}/160 characters)`);
}

main();
