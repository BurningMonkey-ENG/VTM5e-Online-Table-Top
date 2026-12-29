import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { isAllowed } from "@/server/permissions";

test.each(["PERM-A1", "PERM-A2", "PERM-A3", "PERM-A4", "PERM-A20"])(
  "%s: a visitor may",
  (action) => {
    expect(isAllowed("visitor", action)).toBe(true);
  },
);

// The table itself says what is refused: | id | action | visitor | outsider | ...
const refused = readFileSync("docs/spec/permissions.md", "utf8")
  .split("\n")
  .map((line) => line.split("|").map((cell) => cell.trim()))
  .filter((cells) => /^PERM-[A-Z]\d+$/.test(cells[1] ?? "") && cells[3] === "No")
  .map((cells) => cells[1] ?? "");

test("PERM-90, PERM-92: a visitor may do nothing that the table gives only to others", () => {
  expect(refused.length).toBeGreaterThan(80);
  expect(refused.filter((action) => isAllowed("visitor", action))).toEqual([]);
});

test("PERM-92: an action without a row is refused", () => {
  for (const action of ["PERM-A99", "A3", "perm-a3", "PERM-A3 ", "", "toString", "__proto__"]) {
    expect(isAllowed("visitor", action), action).toBe(false);
  }
});
