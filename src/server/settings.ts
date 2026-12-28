/** The settings of the site password (PERM-3 to PERM-8). */
export type Site = { password: string; secret: string };

export type Settings = {
  /** Null: switched off on purpose. */
  site: Site | null;
  /** Null: no database. Only possible while the site password is off. */
  database: { url: string; counterSecret: string } | null;
  /** The header in which the host gives the visitor's network address. Null: all count as one. */
  addressHeader: string | null;
};

/** Throws an error that names the missing setting and never its value (ARCH-10, PERM-8). */
export function readSettings(_env: Record<string, string | undefined>): Settings {
  throw new Error("not built");
}
