# 0001: Language, framework and test tools

- **Date:** 27 December 2026
- **Status:** Proposed. The owner decides by merging.

**Decision in short:** TypeScript and Next.js on Node 24, with the design's own CSS, Drizzle on Postgres 18, Zod, Vitest, Playwright and Biome.

Already decided: Vercel Hobby, Neon Free, Better Auth, Brevo, and pages that ask every 3 seconds ([architecture.md](../spec/architecture.md), section 7). Versions are the newest stable ones in the npm registry on this date. Pin them exactly and commit the lock file.

## The choice

| Part | Choice | Version | Why |
| --- | --- | --- | --- |
| Language | [TypeScript](https://registry.npmjs.org/typescript/7.1.2), strict | 7.1.2 | One language for page, server and tests. Limits are written once (ARCH-2) |
| Framework | [Next.js](https://registry.npmjs.org/next/16.5.3), App Router, with [React](https://registry.npmjs.org/react/19.3.1) | 16.5.3, 19.3.1 | Well documented, made by our host, and `next start` runs on any Node server (ARCH-8) |
| Styling | Plain CSS: the design's files as global styles, CSS Modules for new parts | None | The design is already CSS with tokens. Nothing to translate or install |
| Database access | [Drizzle](https://registry.npmjs.org/drizzle-orm/0.45.4) with [pg](https://registry.npmjs.org/pg/8.23.1) | 0.45.4, 8.23.1 | Typed and close to SQL. Better Auth has an adapter. Neon recommends `pg` with a pool on Vercel |
| Pool on Vercel | [@vercel/functions](https://registry.npmjs.org/@vercel/functions/4.0.8), only in the host folder | 4.0.8 | Closes idle connections before a function sleeps. Not needed on another host |
| Migrations | [drizzle-kit](https://registry.npmjs.org/drizzle-kit/0.31.11) | 0.31.11 | Writes numbered SQL files that a person can read (ARCH-9) |
| Login | [Better Auth](https://registry.npmjs.org/better-auth/1.7.32) with its username add-on | 1.7.32 | Decided. Version 1.7 accepts Next 16 and Drizzle 0.45 |
| Local Postgres | [embedded-postgres](https://registry.npmjs.org/embedded-postgres/18.7.0-beta.19) | 18.7.0-beta.19 | Real Postgres 18 from npm, without Docker or an account. "Beta" is the package's label, Postgres 18.7 itself is stable |
| Permissions | One server module of our own, `authorize(who, action, thing)`, with the table of permissions.md as data | None | One place, and what is not listed is refused (ARCH-4). Every page and request handler goes through it. Not `proxy.ts`: Next.js says that is no boundary |
| Input validation | [Zod](https://registry.npmjs.org/zod/4.6.7), first of all on the server | 4.6.7 | Better Auth already brings it |
| Unit and server tests | [Vitest](https://registry.npmjs.org/vitest/5.1.2) | 5.1.2 | Fast, reads TypeScript directly |
| Browser tests | [Playwright](https://registry.npmjs.org/@playwright/test/1.66.1) | 1.66.1 | Several users at once, phone sizes, Chromium, Firefox and WebKit |
| Accessibility check | [@axe-core/playwright](https://registry.npmjs.org/@axe-core/playwright/4.14.1) | 4.14.1 | Runs inside the browser tests, with the WCAG 2.2 AA rules |
| Linter and formatter | [Biome](https://registry.npmjs.org/@biomejs/biome/2.6.12) | 2.6.12 | One tool for both, with rules for React, Next.js and accessibility |
| Search for secrets | [secretlint](https://registry.npmjs.org/secretlint/15.4.0) and its [pattern rule](https://registry.npmjs.org/@secretlint/secretlint-rule-pattern/13.1.0) | 15.4.0, 13.1.0 | One command, started by a Git hook in the repository and again in CI. GitHub's push protection is switched on as well |
| Rules for secrets | [secretlint's own set](https://registry.npmjs.org/@secretlint/secretlint-rule-preset-recommend/13.1.0) | 13.1.0 | Added at set-up. With a settings file, secretlint looks only for what the file names, so the common keys need this package |
| CI | GitHub Actions, [checkout](https://github.com/actions/checkout/releases) and [setup-node](https://github.com/actions/setup-node/releases) | v7.0.1, v7.1.0 | About 4 to 6 minutes for each pull request. This is an estimate |
| Node and packages | [Node.js](https://nodejs.org/dist/index.json) LTS with the npm it brings | 24.24.0, npm 11.21.3 | Supported by every tool here. Vercel offers 24 and 26. Set `engines` to `24.x`, or Vercel takes 26 |

**CI in two jobs, side by side.** First: types, Biome, secrets, unit and server tests. Second: build, browser tests, accessibility, size of the code.

## Checked against the requirements

A throwaway app outside the repository was built with these versions, on Node 22 and 24.

| Requirement | Result |
| --- | --- |
| 250 KB of code (ARCH-87) | Holds. An almost empty page loads 134 KB compressed, a login page with Better Auth's browser part and Zod 175 KB. That leaves about 75 to 115 KB for us. Old-browser code (39 KB) is not loaded by the browsers of ARCH-79 |
| Any Node server (ARCH-8) | Holds. Built and started without Vercel. No Vercel storage or image service is used |
| Local database (ARCH-101) | Holds. Postgres 18.7 started in under 1 second in a cloud container, without Docker. As root it needs the setting `createPostgresUser`. Two purchases at the same time were handled one after the other |
| Daily job (ARCH-91) | Holds. Hobby allows one run a day, at any minute of the chosen hour. The job is an ordinary address with a secret, so any scheduler can call it. Vercel calls cron jobs a legacy feature and plans to move them |
| Nothing from other companies | Holds. Fonts are files in our repository, loaded with `next/font/local`. Do not use `next/font/google`. The usage reports of Next.js are switched off in `next.config.ts` |

## Settings that must not be forgotten

Better Auth's defaults do not match our specification in these points. Each one gets a test.

1. **Usernames.** By default only Latin letters, digits, `_` and `.` are allowed, up to 30. PERM-11 needs every script, `-`, and at most 24. An own check and NFC solve it. Tried with an Arabic name.
2. **Missing username.** The sign-up accepts an account without one. Our server must refuse it.
3. **Extra addresses.** Close `/is-username-available` (PERM-111) and `/update-user` (PERM-33).
4. **Whole or not at all.** The Drizzle adapter uses transactions only with `transaction: true` (ARCH-31).
5. **Limits.** Attempts are counted in memory, which each server copy has for itself. Use the database, and only the network address that the host sets (ARCH-55).
6. **Tests that are too kind.** When `NODE_ENV` is `test`, the check of origin and return address is off. Set `disableOriginCheck: false`, or PERM-27 and ARCH-11 seem to fail or are not tested.
7. **Our own handlers.** Better Auth protects only its own addresses. The one entry in front of our handlers checks the origin too (ARCH-11).

## Rejected

| Instead of | Rejected | Why |
| --- | --- | --- |
| Next.js | SvelteKit 3.7.0 | Good, but its major version 3 came out in October, and coding agents find more examples for Next.js |
| TypeScript 7 | TypeScript 6.0.3 | Works as well. It is the way back if a tool fails with 7 |
| Own CSS | Tailwind, component libraries | A second design system beside the approved one |
| Drizzle 0.45 | Drizzle 1.0 (release candidate) | Not stable yet, and it changes the folder of migrations |
| Drizzle | Prisma, Kysely | Prisma adds its own language and generated code. Kysely has no generator for migrations from a schema |
| embedded-postgres | Docker, PGlite | Docker does not run everywhere. PGlite has one connection, so it cannot test two requests at once |
| `authorize` | Row rules in Postgres | A second place for the same table, and the pool shares one database user |
| Biome | ESLint with Prettier | Next's ESLint set needs TypeScript below 6.1, and ESLint 9 has had no support since August |
| secretlint | gitleaks 8.30.1 | Knows more keys and reads the history, but is a program to install by hand on each computer |
| npm | pnpm | One more tool, without a gain for one small app |

## Risks

| Risk | What catches it |
| --- | --- |
| A security hole in Next.js or Better Auth. Both had fixes in the last weeks (16.5.2 and 1.7.16) | `npm audit --audit-level=high` in CI, update alerts by GitHub, and one update day in each turn |
| Drizzle runs only migrations newer than the last one. If two branches are merged in the wrong order, one is **skipped without an error** | Only one agent writes migrations at a time. CI fails if a new file is not the newest, or if the database differs from the schema |
| `npm audit` shows 4 medium findings in drizzle-kit, about a development server | Not used online and we do not start that server. `--omit=dev` does not hide them, because Better Auth names drizzle-kit too. CI therefore fails from level high on. Look again when Drizzle 1.0 is stable |
| Neon cuts connections when it sleeps, and an unhandled error of the pool can stop the server | An error handler on the pool, and a test that ends connections on purpose. App through the pooled address, migrations through the direct one |
| The code grows over 250 KB | A browser test adds up the loaded code of each page and fails above the limit. Next.js no longer prints this number |
| Playwright 1.66.1 does not find the browser that is already in the cloud container | It worked with the path to that browser. A setting reads the path. CI installs its own browsers |
| Next.js calls its way of running TypeScript 7 experimental, though it is the default | The type check also runs by itself in CI. Go back to 6.0.3 if needed |
| secretlint does not know keys of Brevo, Neon's API or Better Auth by itself | Three patterns of our own, tried with invented keys. A test keeps them working |

## Sources

Registry entries were read directly. Pages were read as stored copies, some shortened, the oldest from November (the GitHub actions). [Next.js and TypeScript 7](https://nextjs.org/docs/app/api-reference/config/typescript), [version 16](https://nextjs.org/docs/app/guides/upgrading/version-16), [own server](https://nextjs.org/docs/app/guides/self-hosting), [December fixes](https://nextjs.org/blog/december-2026-security-release). Better Auth: [Next.js](https://better-auth.com/docs/integrations/next), [username](https://better-auth.com/docs/plugins/username), [Drizzle](https://better-auth.com/docs/adapters/drizzle), [limits](https://better-auth.com/docs/concepts/rate-limit), [November fixes](https://vercel.com/ja/kb/bulletin/better-auth-november-2026-security-release). Neon: [Vercel](https://neon.com/docs/guides/vercel-connection-methods), [connections](https://neon.com/docs/connect/choose-connection), [Postgres versions](https://neon.com/docs/postgresql/postgres-version-support). [Drizzle 1.0](https://orm.drizzle.team/docs/upgrade-v1), [Biome](https://biomejs.dev/linter/domains/), [ESLint support](https://eslint.org/version-support/), [Node on Vercel](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions), [daily jobs](https://vercel.com/docs/cron-jobs/usage-and-pricing), [push protection](https://docs.github.com/en/code-security/concepts/secret-security/push-protection), [gitleaks version](https://proxy.golang.org/github.com/zricethezav/gitleaks/v8/@latest). Drizzle's order of migrations and the test mode of Better Auth were read in the installed code.
