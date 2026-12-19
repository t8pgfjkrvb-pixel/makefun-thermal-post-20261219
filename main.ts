// Minimal static server for THERMAL POST (game/index.html is self-contained).
// Run: node main.ts   (Node >= 22.6)  ->  http://localhost:8080
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here: string = dirname(fileURLToPath(import.meta.url));
const port: number = Number(process.env.PORT || 8080);

createServer(async (_req, res) => {
  try {
    const html = await readFile(join(here, "game", "index.html"));
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
  } catch {
    res.writeHead(500, { "Content-Type": "text/plain" });
    res.end("game/index.html not found");
  }
}).listen(port, () => console.log(`THERMAL POST at http://localhost:${port}`));
