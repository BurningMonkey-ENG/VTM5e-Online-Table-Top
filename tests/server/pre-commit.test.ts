import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";

let folder: string;
const git = (...args: string[]) => spawnSync("git", args, { cwd: folder, encoding: "utf8" });
const commit = () =>
  git("-c", "user.name=Test", "-c", "user.email=test@example.com", "commit", "-m", "x");

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "v5-table-secrets-"));
  git("init");
  git("config", "core.hooksPath", resolve(".githooks"));
});
afterEach(() => rmSync(folder, { recursive: true }));

// Invented keys, put together here so that this file holds none.
const keys = {
  brevo: `xkeysib-${"0a".repeat(32)}-${"Ab1".repeat(5)}x`,
  "brevo-smtp": `xsmtpsib-${"0a".repeat(32)}-${"Ab1".repeat(5)}x`,
  neon: `napi_${"a1b2".repeat(16)}`,
  "neon-database": `postgresql://owner:${"npg_"}${"Ab1c".repeat(4)}@ep-x.eu-central-1.aws.neon.tech/db`,
  "better-auth": `BETTER_AUTH_SECRET=${"aB3d".repeat(8)}`,
};

test("DoD-23: a commit with a secret is blocked, and every kind of key is named", () => {
  for (const [name, key] of Object.entries(keys)) writeFileSync(join(folder, `${name}.txt`), key);
  git("add", ".");
  // Taking the keys out of the folder does not help while they are staged.
  for (const name of Object.keys(keys)) writeFileSync(join(folder, `${name}.txt`), "");
  const { status, stdout, stderr } = commit();
  expect(status).not.toBe(0);
  for (const name of Object.keys(keys)) expect(stdout + stderr).toContain(`${name}.txt`);
}, 30_000);

test("DoD-23: a commit without a secret goes through", () => {
  writeFileSync(join(folder, "example.txt"), "BETTER_AUTH_SECRET=\n");
  git("add", ".");
  expect(commit().status).toBe(0);
}, 30_000);

test("a commit formats its files, except one with changes that are not staged", () => {
  writeFileSync(join(folder, "whole file.ts"), "export const   a = 'x'");
  writeFileSync(join(folder, "part.ts"), "export const   b = 'x'");
  git("add", ".");
  writeFileSync(join(folder, "part.ts"), "export const   b = 'later'");
  expect(commit().status).toBe(0);
  expect(git("show", "HEAD:whole file.ts").stdout).toBe('export const a = "x";\n');
  expect(git("show", "HEAD:part.ts").stdout).toBe("export const   b = 'x'");
  expect(readFileSync(join(folder, "part.ts"), "utf8")).toBe("export const   b = 'later'");
}, 30_000);

test("a commit with a half finished file still goes through", () => {
  writeFileSync(join(folder, "half.ts"), "export const = (");
  git("add", ".");
  expect(commit().status).toBe(0);
}, 30_000);
