# Rules for agents

V5 Table is a free web app for playing Vampire: The Masquerade 5th Edition: character sheets, dice with homebrew rules, and a live roll log. Its users are players and Storytellers, often on a phone. The readers of this repository are the owner, coding agents and graders of a student project.

**Stage:** framing, design and specification are approved. Tools and skills are chosen. The app is set up with its gates. The owner said on 28 December 2026 that building starts: three turns, and turn 1 is under way. The newest entry in `docs/devlog.md` says where the work is now.

## Read first

Read the row that fits your task, not every file. Search a file for the ids you need.

| Your task touches | Read first |
| --- | --- |
| Scope, or whether something is done | `docs/framing.md` |
| The order of building, gates, turns | `docs/spec.md`, section 4 |
| Dice scoring, pools, rerolls | `docs/dice-rules.md`, then `docs/spec/dice.md`, section 2 |
| The tray, rolling, the log, difficulty, rule switches | `docs/spec/dice.md` and `docs/design/dice.md` |
| Limits, prices, trackers, lists of traits | `docs/character-rules.md` |
| Sheets, creation, approval, XP, homebrew entries, notes | `docs/spec/characters.md` and `docs/design/character.md` |
| Site password, login, chronicles, dashboard, map, story notes, snippets, coterie page | `docs/spec/permissions.md` and `docs/design/chronicle.md` |
| Any read or change on the server | `docs/spec/permissions.md`, sections 4 and 5 |
| Tutorials | `docs/spec/tutorials.md` |
| Leaving, removing, archiving, deleting | `docs/spec/permissions.md`, sections 2 and 7, CHAR-5 to CHAR-11 and CHAR-69 in `docs/spec/characters.md`, and `docs/spec/data.md`, section 2 |
| Stored data, download, logs, mails, legal pages | `docs/spec/data.md` |
| Folders, database, live updates, errors, hosting | `docs/spec/architecture.md` |
| Tools and versions, login settings, new skills or servers | `docs/decisions/` |
| Text that people type | `docs/spec/characters.md`, section 10, and `docs/spec/architecture.md`, section 4 |
| Any screen | `docs/design/look.md`, the mockup in `docs/design/mockups/`, and `docs/spec/architecture.md`, section 5 |

- When texts differ, a decision of the owner comes first, then `docs/framing.md`, then the specification, then the design. Report the difference. `docs/spec.md`, section 6, lists the known ones.
- Text beside an "[Open: ...]" mark counts until the owner decides. Build it as written.
- Use full ids. PERM-A5 is a row of the permission table, A5 is a dice case.

## Architecture rules that are easy to break

- **ARCH-1, ARCH-2:** Keep the dice engine and the character limits pure: no page, database, network, clock or chance inside. Write each limit once, for page and server.
- **ARCH-3:** Throw every die on the server, also for the tray and practice rolls. Never accept a face from a browser.
- **ARCH-4, PERM-92:** Send every request through the one place that knows the permission table. Refuse what has no row there. Hiding a button is not a check.
- **ARCH-5:** Use the tool that skips the checks only for the daily job, account deletion, and decisions on reports, notes and accounts (PERM-207, PERM-212, PERM-222).
- **ARCH-6:** Use the one function that turns a roll into what a player may see, for every way to the browser.
- **ARCH-7:** Keep code that knows a provider in that provider's folder. Never name one in dice, limits or pages.
- **ARCH-8:** Keep the app able to run on one computer without an account at any provider.
- **ARCH-9:** Never edit a merged database file. Add a new one.
- **ARCH-40, ARCH-41:** Check the version of the part that changes, not of the whole sheet.
- **ARCH-101, DATA-65:** Run tests on a local database with invented data, never on the online one.
- **DATA-61, DATA-62:** Log no texts, sheets, emails, keys or hidden difficulties. Load no fonts or scripts from other companies.
- **DATA-75:** For a new kind of personal data, change `docs/spec/data.md`, the policy, the download and the deletion in the same pull request.

## How to work

**Phases:** description, design, specification, this file, skills and MCP servers, building. Start a phase only after the owner approved the one before it.

**Change the specification first, then the code.** Give each change of the specification a line in `docs/spec.md`, section 7. Let a new wish change `docs/framing.md` before anything else.

**One lead agent directs.** The lead gives each sub-agent:

1. an input: the files and ids to read,
2. an output,
3. the files it may change, which no other agent changes at the same time,
4. a check that shows the work is right,
5. a point to stop.

As a sub-agent, stay inside your files. Report what you need elsewhere.

**Which model does what.** Name the model each time you start a sub-agent. Without a name it normally gets the lead's model. To run a skill on another model, start a sub-agent on that model and let it use the skill. `spec-tests` and `spec-review` set theirs.

| Model | Work |
| --- | --- |
| Opus | Leading. `spec-tests`, `spec-review`, `player-view`, code and security review. Choosing what `break-rules` breaks. Building dice, limits, XP, permissions, login, anything hidden, stored data and deletion, database files, version conflicts and protection against sending twice |
| Sonnet | Building other parts that are fully specified. Carrying out `break-rules`, `break-ui`, phone checks and the other DoD items |
| Haiku | Finding files and simple lookups. Never building, testing or checking |

- If unsure, use Opus. Test DoD items about the areas in its row on Opus too.
- Never run a review on a weaker model than the one that built. Checks with fixed steps are not reviews.
- Commands such as `npm test` need no agent of their own.
- When the same tests fail after two tries, give the task to the next stronger model. On Opus, stop and report.

**Three roles, three agents:**

1. The first writes tests from the specification with the skill `spec-tests`, before the code and without seeing any. A test carries the id of its case or rule.
2. The second builds until the tests pass. Never weaken or delete a test to pass. If a test and the specification differ, report it.
3. The third wrote neither. It reviews the result against the specification with the skill `spec-review`.

**Skills by others:** use `ponytail` while building, and `mobile-native` and `break-ui` on screens. This file and the specification win over them. `ponytail` never replaces a test from `spec-tests`. Do not edit them. Their source is in `docs/decisions/0002-skills-and-mcp.md`.

**A turn** is one round of building with a fixed content, listed in `docs/spec.md`, section 4. It starts with a change to that file. It ends with:

- its DoD items checked by someone who did not write the code,
- at least three rules broken on purpose, one each for dice, limits and permissions, with a failing test each time, and the result in the devlog (skill `break-rules`),
- the owner's merge and the version tag.

## Gates before a push

**Commands,** on Node 24 (`.nvmrc`):

| Command | Does |
| --- | --- |
| `npm ci` | Installs, and switches on what runs before each commit: format, then the search for secrets |
| `npm run dev` | Starts the app at http://localhost:3000. It needs `.env.local`, a copy of `.env.example` |
| `npm run check` | Runs all gates below, one after the other |
| `npm run types`, `npm run lint`, `npm run secrets` | Type check, linter and format, search for secrets |
| `npm test` | All tests outside `tests/browser`, on a local Postgres that starts by itself. One file: `npx vitest run <file>` |
| `npm run test:browser` | Builds, then runs `tests/browser`: accessibility, headings, size of the code |
| `npm run format` | Repairs format and simple findings |
| `npm run db:migration` | Writes the next database file after a change of `src/database/schema.ts` |

- Add each new page and state, with its status, to the list in `tests/browser/pages.spec.ts`.
- A cloud container starts with Node 22, and `npm ci` refuses that. Node 24 is there too. Begin each shell call with `export PATH=/opt/node24/bin:$PATH CHROMIUM_PATH=/opt/pw-browsers/chromium`. Only Chromium runs there. GitHub also runs Firefox and WebKit.
- The documentation of the installed Next.js is in `node_modules/next/dist/docs/`.

`docs/spec.md`, section 4, lists the gates. Run them all before each push. Never switch one off to merge.

## Stop and ask the owner

Ask with the ids, the possible answers and a recommendation. Go on with work that does not depend on the answer. Stop when:

- A rule of the game is unclear, or the rules give no single answer. If they do and only the case is missing, add a case with the next free id and go on. Never fill a gap from memory of the rulebook.
- Two approved files disagree and the order above does not settle it.
- A page needs an action that has no row in the permission table.
- A request changes the scope or skips a phase, such as filters for the roll log or house prices for XP, which `docs/framing.md` puts later.
- Something in scope has to be cut because time runs short. The owner decides about cuts on 9 January, in the order of `docs/framing.md`.
- The work needs an account, a secret, a payment, a new outside service or the private repository for copies (ARCH-104).
- A tool, skill or MCP server is needed that `docs/decisions/` does not name.

A deadline is never a reason to weaken a test or skip a gate.

## Commits, devlog, pull requests

- Work on a branch. Commit before every agent run. Put one change in each commit, and say in the message what changed.
- Never rewrite history.
- Add an entry at the top of `docs/devlog.md` as part of the work: `## YYYY-MM-DD: What was done`, then the points Goal, What the agent did, Instructions that mattered, What went wrong, Decisions. Tell honestly what failed. Say who decided: the owner or the agents.
- Update the stage above, and `README.md`, when they are no longer true.
- After a push, open a pull request that names the ids and what was checked. An agent that did not write the work reviews it. Fix failing gates. The owner does the last review and the merge.

**The repository is public.** Never commit secrets, real player data, rulebook text, official art except the required logo, or anyone's name, email or location. Never put links to agent sessions in files, commit messages or pull requests, even if a tool adds them by itself.

## Likely mistakes

- **Guessed dice rules.** Agents get these wrong: one Willpower for each roll (E1), a rerolled skull that loses its −1 (W2), messy decided by any hunger 10 (T5). Each of the five homebrew rules switches alone, so never code only "homebrew or default".
- **"Full" trackers.** Full Health means full of damage, not unhurt (F1 to F11).
- **A leaked hidden difficulty.** A colour, a badge, an empty field, a time of change or the download can tell. Test what the browser receives, not what the page shows (DICE-43 to DICE-48, skill `player-view`).
- **Different limits in page and server.** Run the same C-T cases on both.
- **A roll or purchase that counts twice.** Give each intention its own id. Never send it again by itself after a lost answer (ARCH-50 to ARCH-54, DICE-59 to DICE-68).
- **Changes that overwrite or block each other.** Refuse an old version and keep what was typed (CHAR-71 to CHAR-73).
- **A login that leads to another site.** Return only to addresses inside the app (PERM-27).
- **A disabled button without a reason.** Put the reason beside it, and keep it reachable by keyboard (ARCH-78).
