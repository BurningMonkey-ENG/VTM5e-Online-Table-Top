/** Someone who is not logged in. The other columns of the table come with accounts, in turn 2. */
export type Role = "visitor";

/** The rows of docs/spec/permissions.md, section 4, that are built. */
const TABLE: ReadonlyMap<string, readonly Role[]> = new Map([
  ["PERM-A1", ["visitor"]],
  ["PERM-A2", ["visitor"]],
  ["PERM-A3", ["visitor"]],
  ["PERM-A4", ["visitor"]],
  ["PERM-A20", ["visitor"]],
]);

/** ARCH-4, PERM-92: true only for an action that has a row with "Yes" in the column of the role. */
export function isAllowed(role: Role, action: string): boolean {
  return TABLE.get(action)?.includes(role) ?? false;
}
