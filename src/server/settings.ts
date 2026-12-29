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
export function readSettings(env: Record<string, string | undefined>): Settings {
  const required = (name: string, characters = 1) => {
    const value = env[name] ?? "";
    if (value.length >= characters) return value;
    const least = characters > 1 ? ` It needs at least ${characters} characters.` : "";
    throw new Error(`The setting ${name} is missing.${least} README.md explains the settings.`);
  };

  const site =
    env.SITE_PASSWORD_OFF === "true"
      ? null
      : {
          password: required("SITE_PASSWORD", 16),
          secret: required("SITE_PASSWORD_SECRET", 32),
        };
  const database =
    site || env.DATABASE_URL
      ? { url: required("DATABASE_URL"), counterSecret: required("COUNTER_SECRET", 32) }
      : null;
  return { site, database, addressHeader: env.ADDRESS_HEADER || null };
}
