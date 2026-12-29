# V5 Table

A fan-made web app for playing Vampire: The Masquerade 5th Edition online, with character sheets, homebrew dice and a live roll log for players and Storytellers.

**Status:** the description, the design and [the specification](docs/spec.md) are approved. Turn 1 is under way: the dice engine, the dice tray, the dice rules, the shared password in front of the site, the legal pages, the contact form and the daily job are built. Going online comes next. Tools and skills are listed in [docs/decisions](docs/decisions).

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

The file `.env.local` switches the site password off, because only you can open the app. Without a database, rolls are not counted against the limit of 30 in a minute, and the contact form cannot store messages.

## Settings for a site that others can open

The server does not start while one of the first eight is missing. Set them at your host, never in a file of this repository.

| Setting | What it is |
| --- | --- |
| `SITE_PASSWORD` | The shared password, at least 16 characters. Make it by chance, for example with `openssl rand -base64 18` |
| `SITE_PASSWORD_SECRET` | Signs the cookie, at least 32 characters: `openssl rand -hex 32` |
| `COUNTER_SECRET` | Hides network addresses in the database, another one of the same kind |
| `DATABASE_URL` | A Postgres 18 database |
| `CRON_SECRET` | Starts the daily job, at least 32 letters and digits: `openssl rand -hex 32` |
| `BREVO_API_KEY` | The key of the mail service Brevo, an API key and not an SMTP key |
| `MAIL_FROM` | The sender of all mails: a mailbox made only for this app, added at Brevo as a sender |
| `CONTACT_TO` | The mailbox that gets the messages of the contact form |
| `DATABASE_DIRECT_URL` | Only if `DATABASE_URL` leads to a pool, as at Neon: the direct address, for changing tables |
| `MAIL_FILE` | A file that gets the mails instead of Brevo. Only for your own computer |
| `ADDRESS_HEADER` | The header in which the host itself writes the network address of a visitor. Without it, all visitors share one limit, so 10 wrong passwords by one person stop everyone new for 15 minutes |
| `SITE_PASSWORD_OFF` | `true` opens the site to everyone |

The tables come from the files in `src/database/migrations`: `DATABASE_URL=... npx drizzle-kit migrate`. At Vercel each build does this by itself.

### At Vercel and Neon

`vercel.json` holds the region Frankfurt, the build, the daily job, and that only `main` is built.

1. Neon: a new project in Frankfurt with Postgres 18. Copy both addresses, with and without "-pooler".
2. Vercel: a new project from this repository. Set all settings only for "Production", as sensitive values, with `ADDRESS_HEADER` = `x-forwarded-for`. Vercel [writes it itself](https://vercel.com/docs/headers/request-headers).
3. Vercel, Deployment Protection: leave "Standard Protection" on, so that the addresses of older versions are closed.
4. Brevo, Settings, Transactional emails, Retention rules: logs 1 month, previews never. The privacy policy promises both.
5. The mailbox of `CONTACT_TO`: once a month, delete what is older than 5 months, and empty the bin. So no copy stays longer than 6 months, as the privacy policy promises. In Gmail, search for `older_than:5m`. Keep a message that must stay longer (PERM-218).
   For a request about personal data, first write to the email that is stored with the data, and wait for a yes from there. Send data only to that email. If it differs from the one in the request, or none is stored, do nothing and say only that you could not check (DATA-77).
6. Open `/api/health`. It says `{"ok":true}` when the app and its database work.

The quiet copy (ARCH-102) is a second project at both, made the same way. Switch its daily job off in Vercel under "Cron Jobs", or it wakes the database every day.

### The daily job and contact messages

Any scheduler can start the job: `curl -H "Authorization: Bearer <CRON_SECRET>" https://<address>/api/daily-job`. It deletes what is over and sends the messages of the contact form that wait. On your own computer the address is `http://localhost:3000`, the secret stands in `.env.local`, and the mails go to the file `mails.local.jsonl`. A message that has to stay longer than 6 months (PERM-218) is marked by hand, with the id from its mail: `update contact_message set keep = true where id = '...'`.

## Check it

```sh
npx playwright install   # once, downloads the browsers for the tests
npm run check
```

This runs the type check, the linter, the search for secrets, the tests and the accessibility check. The tests start their own Postgres and delete it afterwards. GitHub runs the same checks on every pull request.

This is a student project for a course in agentic software engineering.
