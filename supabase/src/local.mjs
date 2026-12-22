import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

const root = new URL("../../", import.meta.url);
const cli = fileURLToPath(import.meta.resolve("supabase/dist/supabase.js"));

// Keep CLI status and start output (including private keys) out of Turbo logs.
function run(...args) {
  const result = spawnSync(process.execPath, [cli, ...args, "--agent", "no"], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
    stdio: ["ignore", "pipe", "inherit"],
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Supabase ${args[0]} failed (${result.status})`);
  return result.stdout;
}

const command = process.argv[2];
if (command === "start") {
  run("start");
  console.log("Local Supabase is ready.");
} else if (command === "env") {
  const { API_URL, PUBLISHABLE_KEY } = parseEnv(run("status", "-o", "env"));
  if (!API_URL || !PUBLISHABLE_KEY) throw new Error("Missing local URL or publishable key.");
  for (const [app, prefix] of [
    ["web", "NEXT_PUBLIC"],
    ["mobile", "EXPO_PUBLIC"],
  ]) {
    const url = app === "mobile" ? API_URL.replace("127.0.0.1", "10.0.2.2") : API_URL;
    const content = `${prefix}_SUPABASE_URL=${url}\n${prefix}_SUPABASE_PUBLISHABLE_KEY=${PUBLISHABLE_KEY}\n`;
    try {
      writeFileSync(new URL(`apps/${app}/.env.local`, root), content, { flag: "wx" });
      console.log(`Created apps/${app}/.env.local`);
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      console.log(`Kept existing apps/${app}/.env.local`);
    }
  }
} else if (command === "types" || command === "check") {
  const file = new URL("packages/types/src/database.types.ts", root);
  const types = run("gen", "types", "typescript", "--local", "--schema", "public").replaceAll(
    "\r\n",
    "\n",
  );
  if (!types.includes("export type Database")) throw new Error("Invalid type generation output");
  if (command === "types") writeFileSync(file, types);
  else if (readFileSync(file, "utf8").replaceAll("\r\n", "\n") !== types) {
    throw new Error("Database types are outdated. Run pnpm db:types.");
  }
} else {
  throw new Error(`Unknown operation: ${command}`);
}
