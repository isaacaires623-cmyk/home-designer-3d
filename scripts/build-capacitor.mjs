import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const apiDir = path.join(root, "src", "app", "api");
const apiBackup = path.join(root, ".api-backup-cap");
const testsDir = path.join(root, "tests");
const testsBackup = path.join(root, ".tests-backup-cap");
const nextTypesDir = path.join(root, ".next");

function safeMove(src, dest) {
  if (fs.existsSync(src)) {
    if (fs.existsSync(dest)) {
      fs.rmSync(dest, { recursive: true, force: true });
    }
    fs.renameSync(src, dest);
  }
}

try {
  safeMove(apiDir, apiBackup);
  safeMove(testsDir, testsBackup);
  if (fs.existsSync(nextTypesDir)) {
    fs.rmSync(nextTypesDir, { recursive: true, force: true });
  }

  console.log("Building static Next.js bundle for Capacitor (out/)...");
  execSync("npx next build", {
    stdio: "inherit",
    env: { ...process.env, CAPACITOR_BUILD: "true" },
  });
} finally {
  safeMove(apiBackup, apiDir);
  safeMove(testsBackup, testsDir);
}
