/** Someone who is not logged in. The other columns of the table come with accounts, in turn 2. */
export type Role = "visitor";

/** ARCH-4, PERM-92: true only for an action that has a row with "Yes" in the column of the role. */
export function isAllowed(_role: Role, _action: string): boolean {
  throw new Error("not built");
}
