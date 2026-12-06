// news-image-20261206 — copies the pre-drawn entry image to the output dir.
// Node 22, standard library only. Two runs write byte-identical output
// because this is a pure file copy. The copy is atomic (temp file + rename)
// and the source is checked to be a real PNG before anything is written.
import { copyFileSync, mkdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const src = new URL("./entry.png", import.meta.url);

// PNG files start with this 8-byte signature; refuse anything else so a
// corrupt or misplaced source can never become the entry.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const bytes = readFileSync(src);
if (bytes.length === 0 || !bytes.subarray(0, 8).equals(PNG_MAGIC)) {
  throw new Error("entry.png is missing or is not a PNG file");
}

mkdirSync(outDir, { recursive: true });
const tmp = join(outDir, ".entry.png.tmp");
const dest = join(outDir, "entry.png");
copyFileSync(src, tmp);
renameSync(tmp, dest);

// A leftover temp file from an interrupted run must not linger next to
// the entry; the rename above already moved it, so this is a no-op guard.
rmSync(tmp, { force: true });
