// Neon Pitch — Starlight Cup: hand-in program for the make.fun soccer bounty.
//
// Grader contract (Node 22, standard library only, no network): running
// `node main.ts` with no arguments copies game/ and screenshots/ from beside
// this file into /output and writes /output/dossier.json with buildDossier
// from the vendored make.fun library, unchanged. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The run is deterministic: two runs write byte-identical output.
//
// For humans only: `node main.ts --serve` serves game/ locally instead.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, normalize, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const here: string = fileURLToPath(new URL(".", import.meta.url));

// The gate's caps: 3-4 screenshots of at most 256 KiB, game/ at most 993
// files/directories and 48 MiB, paths under game/ at most 1000 bytes, and
// the dossier's source text capped at 160 KiB.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy the game and its screenshots to the output dir and write the dossier. */
function handIn(): void {
  const out: string = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(out, { recursive: true });
  cpSync(join(here, "game"), join(out, "game"), { recursive: true });
  mkdirSync(join(out, "screenshots"), { recursive: true });
  if (existsSync(join(here, "screenshots"))) {
    cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
  }
  try {
    writeFileSync(join(out, "dossier.json"), buildDossier(out, CAPS));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    // Local runs are where a refusal can be read; the grader keeps its
    // output, so name the broken cap plainly and fail the run.
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    console.error("Check screenshots/ (3-4 PNG/JPEG, each <= 256 KiB) and game/ size caps.");
    process.exitCode = 1;
  }
}

// ---- local play (never runs in the grader: it passes no arguments) ----

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

/** Serve game/ on localhost so the match can be played in desktop Chrome. */
async function serveGame(port: number): Promise<void> {
  const { createServer } = await import("node:http");
  const { readFile } = await import("node:fs/promises");
  const gameDir: string = join(here, "game");
  const server = createServer(async (req, res) => {
    const urlPath: string = decodeURIComponent((req.url ?? "/").split("?")[0]);
    const rel: string = urlPath === "/" ? "index.html" : normalize(urlPath).replace(/^[/\\]+/, "");
    const filePath: string = join(gameDir, rel);
    if (!filePath.startsWith(gameDir)) {
      res.writeHead(403).end("Forbidden");
      return;
    }
    try {
      const body: Buffer = await readFile(filePath);
      res.writeHead(200, { "Content-Type": MIME[extname(filePath)] ?? "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
    }
  });
  server.listen(port, () => {
    console.log(`Neon Pitch — Starlight Cup: open http://localhost:${port} in desktop Chrome`);
  });
}

const args: string[] = process.argv.slice(2);
if (args.includes("--serve")) {
  const portArg: string | undefined = args.find((a: string) => a.startsWith("--port="));
  await serveGame(portArg ? Number(portArg.slice("--port=".length)) : 4173);
} else {
  handIn();
}
