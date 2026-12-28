# V5 Table

A fan-made web app for playing Vampire: The Masquerade 5th Edition online, with character sheets, homebrew dice and a live roll log for players and Storytellers.

**Status:** the description, the design and [the specification](docs/spec.md) are approved. Turn 1 is under way: the dice engine, the dice tray, the dice rules and the shared password in front of the site are built. The legal pages, the contact form and going online come next. Tools and skills are listed in [docs/decisions](docs/decisions).

## Run it

You need [Node.js](https://nodejs.org) 24 and Git. You need no account and no database.

```sh
git clone https://github.com/BurningMonkey-ENG/VTM5e-Online-Table-Top.git
cd VTM5e-Online-Table-Top
npm ci
cp .env.example .env.local
npm run dev
```

Then open http://localhost:3000.

The file `.env.local` switches the site password off, because only you can open the app. Without a database, rolls are not counted against the limit of 30 in a minute.

## Settings for a site that others can open

The server does not start while one of the first four is missing. Set them at your host, never in a file of this repository.

| Setting | What it is |
| --- | --- |
| `SITE_PASSWORD` | The shared password, at least 16 characters. Make it by chance, for example with `openssl rand -base64 18` |
| `SITE_PASSWORD_SECRET` | Signs the cookie, at least 32 characters: `openssl rand -hex 32` |
| `COUNTER_SECRET` | Hides network addresses in the database, another one of the same kind |
| `DATABASE_URL` | A Postgres 18 database |
| `ADDRESS_HEADER` | The header in which the host itself writes the network address of a visitor. Without it, all visitors share one limit, so 10 wrong passwords by one person stop everyone new for 15 minutes |
| `SITE_PASSWORD_OFF` | `true` opens the site to everyone |

The tables come from the files in `src/database/migrations`: `DATABASE_URL=... npx drizzle-kit migrate`.

## Check it

```sh
npx playwright install   # once, downloads the browsers for the tests
npm run check
```

This runs the type check, the linter, the search for secrets, the tests and the accessibility check. The tests start their own Postgres and delete it afterwards. GitHub runs the same checks on every pull request.

This is a student project for a course in agentic software engineering.
