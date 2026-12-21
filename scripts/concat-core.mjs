// Concatenates compiled core files in tsconfig order into build/core.js (one global script).
import fs from "node:fs";
const cfg = JSON.parse(fs.readFileSync("tsconfig.json", "utf8"));
const out = cfg.files.map(f => fs.readFileSync(f.replace("src/core", "build/core").replace(/\.ts$/, ".js"), "utf8")).join("\n");
fs.writeFileSync("build/core.js", out);
console.log("core.js", out.length, "bytes");
