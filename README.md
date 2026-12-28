# V5 Table

A fan-made web app for playing Vampire: The Masquerade 5th Edition online, with character sheets, homebrew dice and a live roll log for players and Storytellers.

**Status:** the description, the design and [the specification](docs/spec.md) are approved. The app is set up, but so far it is one empty page. The dice tray comes first. Tools and skills are listed in [docs/decisions](docs/decisions).

## Run it

You need [Node.js](https://nodejs.org) 24 and Git. You need no account and no database.

```sh
git clone https://github.com/BurningMonkey-ENG/VTM5e-Online-Table-Top.git
cd VTM5e-Online-Table-Top
npm ci
npm run dev
```

Then open http://localhost:3000.

## Check it

```sh
npx playwright install   # once, downloads the browsers for the tests
npm run check
```

This runs the type check, the linter, the search for secrets, the tests and the accessibility check. The tests start their own Postgres and delete it afterwards. GitHub runs the same checks on every pull request.

This is a student project for a course in agentic software engineering.
