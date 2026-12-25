import { defineConfig } from "vite";
import { readFileSync, writeFileSync, renameSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";

const file = join(homedir(), ".kanji-spotter-ranks.json");
const modes = ["エンドレス","小学校レベル","常用漢字","食べ物","自然","感情","動物","地名"];
type Entry = { name:string; value:number; mode:string };

async function ranks(req:IncomingMessage,res:ServerResponse) {
  res.setHeader("Content-Type","application/json");
  res.setHeader("Cache-Control","no-store");
  const fail = (code:number) => { res.statusCode=code; res.end("{}"); };
  try {
    let mode = new URL(req.url || "/", "http://localhost").searchParams.get("mode");
    let entry:Entry | undefined;
    if (req.method === "POST") {
      if (req.headers["content-type"] !== "application/json" ||
          (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)) return fail(403);
      let body="";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body+=chunk;
        if (body.length>512) return fail(413);
      }
      const data=JSON.parse(body);
      mode=data.mode;
      const {name,value}=data;
      if (!mode || typeof name!=="string" || !name.trim() || name.length>12 ||
          !Number.isSafeInteger(value) || value<0 || value>86400000) return fail(400);
      entry={mode,name:name.trim(),value};
    } else if (req.method !== "GET") return fail(405);
    if (!mode || !modes.includes(mode)) return fail(400);
    let rows:Entry[]=[];
    try { rows=JSON.parse(readFileSync(file,"utf8")); }
    catch (error) { if (error.code !== "ENOENT") throw error; }
    const board=rows.filter(row=>row.mode===mode);
    if (entry) board.push(entry);
    board.sort((a,b)=>mode===modes[0]?b.value-a.value:a.value-b.value);
    if (!entry) return res.end(JSON.stringify(board.slice(0,10)));
    const rank = board.indexOf(entry)+1;
    writeFileSync(file+".tmp", JSON.stringify([...rows.filter(row=>row.mode!==mode),...board.slice(0,1000)]));
    renameSync(file+".tmp",file);
    res.end(JSON.stringify({rank}));
  } catch { fail(500); }
}

export default defineConfig({
  base: "./",
  plugins: [{
    name:"kanji-ranks",
    configureServer(server) { server.middlewares.use("/api/ranks",ranks); },
    configurePreviewServer(server) { server.middlewares.use("/api/ranks",ranks); }
  }]
});
