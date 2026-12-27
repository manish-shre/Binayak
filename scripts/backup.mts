// Saves the database to backups/, or loads one back:
//   npm run db:backup
//   npm run db:restore -- backups/<file>.sql
import "dotenv/config";
import { spawnSync } from "node:child_process";
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, renameSync, rmSync } from "node:fs";
import path from "node:path";

const KEEP = 30;
const { DB_HOST = "localhost", DB_PORT = "3306", DB_USER = "", DB_PASSWORD = "", DB_NAME = "" } = process.env;
const [mode, file] = process.argv.slice(2);

function run(tool: "mysql" | "mysqldump", args: string[], stdio: ["ignore" | number, "ignore" | number, "inherit"]) {
  const installed = `C:/Program Files/MySQL/MySQL Server 8.4/bin/${tool}.exe`;
  const result = spawnSync(existsSync(installed) ? installed : tool, ["-h", DB_HOST, "-P", DB_PORT, "-u", DB_USER, "--default-character-set=utf8mb4", ...args, DB_NAME], {
    stdio,
    env: { ...process.env, MYSQL_PWD: DB_PASSWORD },
  });
  return result.status === 0;
}

if (mode === "restore") {
  if (!file || !existsSync(file)) {
    console.error("Name the backup to load, for example: npm run db:restore -- backups/2026-12-27_09-00-00.sql");
    process.exitCode = 1;
  } else {
    const input = openSync(file, "r");
    const ok = run("mysql", [], [input, "ignore", "inherit"]);
    closeSync(input);
    console.log(ok ? `Database restored from ${file}` : "The restore failed.");
    if (!ok) process.exitCode = 1;
  }
} else {
  mkdirSync("backups", { recursive: true });
  const name = path.join("backups", `${new Date().toLocaleString("sv-SE").replace(" ", "_").replaceAll(":", "-")}.sql`);
  const part = `${name}.part`;
  const output = openSync(part, "w");
  const ok = run("mysqldump", ["--single-transaction", "--no-tablespaces", "--set-gtid-purged=OFF"], ["ignore", output, "inherit"]);
  closeSync(output);
  if (ok) {
    renameSync(part, name);
    console.log(`Database saved to ${name}`);
    for (const old of readdirSync("backups").filter((f) => /^\d{4}-\d\d-\d\d_\d\d-\d\d-\d\d\.sql$/.test(f)).sort().slice(0, -KEEP)) rmSync(path.join("backups", old));
  } else {
    rmSync(part, { force: true });
    console.error("No backup was made. Is MySQL running? In PowerShell as administrator: Start-Service MySQL84");
    // The automatic backup before "npm run dev" must not stop the site from starting.
    if (mode !== "auto") process.exitCode = 1;
  }
}
