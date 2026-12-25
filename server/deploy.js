// npm run deploy   puts the site online and prints the two private links
// npm run try      runs the same thing on this computer only
import { spawnSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const local = process.argv.includes("--local");

// Stop here if notes.js has a mistake, so a broken list never goes online.
let mistakes;
try {
  mistakes = new Function(readFileSync("notes.js", "utf8") + readFileSync("join.js", "utf8") + ";return joinNotes(NOTES, MACHINES)")();
} catch (e) {
  mistakes = [`The file can't be read: ${e.message}. Look for a missing quote, comma or bracket.`];
}
if (mistakes.length) {
  console.error("\nNothing was put online. Fix these in notes.js first:\n\n  " + mistakes.join("\n  ") + "\n");
  process.exit(1);
}

// The keys are made once and then reused, so her link never changes.
// Keep secrets.json: without it, the next deploy would make new links.
if (!existsSync("secrets.json")) {
  const key = () => randomBytes(24).toString("base64url");
  writeFileSync("secrets.json", JSON.stringify({ HER_KEY: key(), TEST_KEY: key() }, null, 2) + "\n");
}
const { HER_KEY, TEST_KEY } = JSON.parse(readFileSync("secrets.json", "utf8"));

mkdirSync("public", { recursive: true });
for (const f of ["index.html", "styles.css", "MinecraftStandard.otf", "notes.js", "join.js", "sprites.js", "art.js", "game.js"]) copyFileSync(f, `public/${f}`);
// every picture in the folder goes along, so new ones need no change here
rmSync("public/pictures", { recursive: true, force: true });
cpSync("pictures", "public/pictures", { recursive: true, filter: f => !/\/\.[^/]*$/.test(f) });

const show = base => console.log(`\nHer link (save this for her):\n  ${base}/${HER_KEY}/\n\nYour testing link (separate almanac):\n  ${base}/${TEST_KEY}/\n`);
const wrangler = (args, env) => spawnSync(process.execPath, ["node_modules/wrangler/bin/wrangler.js", ...args], { stdio: "inherit", env: { ...process.env, ...env } }).status ?? 1;

if (local) {
  writeFileSync(".dev.vars", `HER_KEY=${HER_KEY}\nTEST_KEY=${TEST_KEY}\n`);
  show("http://localhost:8787");
  process.exit(wrangler(["dev", "--port", "8787"]));
}

const log = "deploy-result.ndjson";
rmSync(log, { force: true });
const status = wrangler(["deploy", "--secrets-file", "secrets.json"], { WRANGLER_OUTPUT_FILE_PATH: log });
if (status) process.exit(status);
const target = existsSync(log) && readFileSync(log, "utf8").match(/https:\/\/[\w.-]+\.workers\.dev/)?.[0];
rmSync(log, { force: true });
show(target || "https://<the workers.dev address shown above>");
