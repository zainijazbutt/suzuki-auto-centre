import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { createConnection } from "node:net";

const cmsOnly = process.argv.includes("--cms");
const url = cmsOnly ? "http://127.0.0.1:3003/admin" : "http://127.0.0.1:3002/";
const next = resolve("node_modules/next/dist/bin/next");
if (!existsSync(next)) throw new Error("Install dependencies with npm ci in the shop directory.");
// SQLite cannot create its own folder, and Git does not keep an empty one.
mkdirSync("cms/data", {recursive:true});
if (!existsSync("cms/.env.local")) {
  if (existsSync("cms/data/store.sqlite")) throw new Error("Restore cms/.env.local for this existing store.");
  writeFileSync("cms/.env.local", "PAYLOAD_SECRET=" + randomBytes(48).toString("hex"), {flag:"wx"});
}

function listening(port) {
  return new Promise(resolve => {
    const socket = createConnection(port, "127.0.0.1");
    socket.once("connect", () => { socket.end(); resolve(true); });
    socket.once("error", () => resolve(false));
  });
}
for (const port of cmsOnly ? [3003] : [3003,3002]) {
  if (await listening(port)) continue;
  const server = spawn(process.execPath, [next,"dev","--webpack","-H","127.0.0.1","-p",String(port)], {
    cwd: port === 3003 ? "cms" : ".",
    detached:true, windowsHide:true, stdio:"ignore",
  });
  server.unref();
}
console.log("Starting Suzuki Auto Centre…");
const deadline = Date.now() + 120000;
while (Date.now() < deadline) {
  try {
    const endpoint = cmsOnly ? "http://127.0.0.1:3003/shop-data" : url + "api/shop-data";
    const response = await fetch(endpoint, {signal:AbortSignal.timeout(65000)});
    if (response.ok && Array.isArray((await response.json()).products)) {
      console.log(url);
      if (!process.argv.includes("--check")) spawn("rundll32.exe", ["url.dll,FileProtocolHandler",url], {windowsHide:true});
      break;
    }
  } catch {
    // The CMS may still be compiling its first request.
  }
  await delay(1000);
}
if (Date.now() >= deadline) throw new Error("Startup timed out. Check the local shop and CMS on ports 3002 and 3003.");
