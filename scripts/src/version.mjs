import { readFileSync, writeFileSync } from "node:fs";

const manifest = JSON.parse(readFileSync("package.json", "utf8"));
const [major, minor] = manifest.version.split(".");
const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
manifest.version = `${major}.${Number(minor) + 1}.${date}`;
writeFileSync("package.json", `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`${manifest.name}: ${manifest.version}`);
