# Specification: V5 Table

What the app must do, exact enough to build and test it without asking. The specification changes before the code does. Every change gets a line in section 7.

| File | Holds | Ids |
| --- | --- | --- |
| This file | The five parts in short, what is built when, decisions | |
| [dice-rules.md](dice-rules.md) | Every dice rule, case by case | P, F, S, T, B, W, R, M, D, V, E, A, H, K, G |
| [character-rules.md](character-rules.md) | Limits, prices and lists, with test cases | C |
| [spec/dice.md](spec/dice.md) | Rolling, the roll log, difficulty, rule switches | DICE |
| [spec/characters.md](spec/characters.md) | Sheets, approval, XP, homebrew, notes | CHAR |
| [spec/permissions.md](spec/permissions.md) | Accounts, chronicles, who may do what, map, dashboard, story notes, snippets, coterie page | PERM |
| [spec/data.md](spec/data.md) | What is stored and why, privacy, legal duties | DATA |
| [spec/architecture.md](spec/architecture.md) | Boundaries, conflicts, accessibility, speed, choice of tools | ARCH |
| [spec/tutorials.md](spec/tutorials.md) | When the two tutorials appear, how to call them back, their sections | TUT |

**When two texts differ:** a decision of the owner comes first, then [framing.md](framing.md), then these files, then the design. Whoever finds a difference reports it and does not choose silently.

## 1. Goal and reason

Our table loses time to slow rolls, rule mistakes and characters that are not at hand. V5 Table keeps the sheets, rolls the table's own dice rules and shows every roll to everyone at once. It works when a Storyteller and at least two players run a whole session with it and nobody has to leave the app to go on (DoD-20).

Who it is for, what is in scope and what is not is in [framing.md](framing.md).

## 2. Success criteria

The definition of done in [framing.md](framing.md) decides when the project is finished. This table shows where the rules for each item are.

| Done when | Rules | Checked by |
| --- | --- | --- |
| DoD-1 Dice rules | dice-rules.md, DICE-5 to DICE-11 | A test for each case |
| DoD-2 Tray | DICE-19 to DICE-24 | Tests, and a tester counts by hand |
| DoD-3 Sheet roll | DICE-25 to DICE-42, DICE-59 to DICE-98, DICE-120 to DICE-124, K1 to K12, ARCH-20 to ARCH-25 | Tests with two browsers, then a tester |
| DoD-4 Hidden difficulty | DICE-43 to DICE-58, PERM-100 to PERM-112 | A test reads what the browser receives |
| DoD-5 Accounts | PERM-10 to PERM-33 | Tests, and a tester with a real mailbox |
| DoD-6 Creation | C-1 to C-30, C-53, CHAR-12 to CHAR-21 | The C-T cases in browser and server, then a new player |
| DoD-7 Approval | CHAR-5 to CHAR-40, CHAR-81, CHAR-82, R1 to R9, DICE-79 | Tests, then a tester |
| DoD-8 XP | C-31 to C-37, CHAR-41 to CHAR-52 | Tests, then a tester |
| DoD-9 Permissions | The table in spec/permissions.md | One direct request for each row and column |
| DoD-10 Leaving | PERM section 7 | A test for each row |
| DoD-11 Notes | CHAR-61 to CHAR-70, PERM-N rows | Tests with four accounts |
| DoD-12 Dashboard | PERM-120, PERM-121, ARCH-21 | A tester |
| DoD-13 Homebrew list | CHAR-53 to CHAR-60 | Tests, then a tester |
| DoD-14 Map | PERM-130 to PERM-136 | A test reads what a player receives, then a phone |
| DoD-15 to DoD-17 Privacy | spec/data.md | Tests, and reading the pages against the table |
| DoD-18, DoD-19 Phone, accessibility | ARCH-70 to ARCH-79 | Automatic check on each pull request, then by hand |
| DoD-20 Real session | ARCH-80 to ARCH-92 | The session itself |
| DoD-21 to DoD-24 Path and release | Section 4 | A person who was not part of the work |
| DoD-25 Story notes | PERM-170 to PERM-181, PERM-S6 to PERM-S8, PERM-113 | A test reads what a player receives, then a tester |
| DoD-26 Tutorials | spec/tutorials.md | Tests, then two people new to the app |
| DoD-27 Saved rolls | DICE-100 to DICE-106, PERM-R10, PERM-R11 | Tests, then a tester |
| DoD-28 Sessions | DICE-110 to DICE-117, PERM-R12 to PERM-R16, PERM-114 | A test reads what a player receives, then a tester |
| DoD-29 Snippets | PERM-182 to PERM-189, PERM-S9, PERM-S10, PERM-115 | A test reads what each player receives, then a tester |
| DoD-30 Modifiers for a scene | DICE-125 to DICE-131, G1 to G8, PERM-R17 to PERM-R19 | Tests, then a tester |
| DoD-31 Coterie page | PERM-190 to PERM-198, PERM-G1 to PERM-G4 | Tests with three accounts, then a tester |
| DoD-36 Hide a note | PERM-222, PERM-S15, PERM-S20, PERM-116, PERM-117, PERM-166 | A test reads what the writer and other readers receive, then a tester |
| DoD-33 Blocked accounts | PERM-212 to PERM-221, PERM-S17 to PERM-S19 | Tests with invented accounts and harmless texts only |
| DoD-34 Mature content | PERM-58, PERM-59, PERM-C18 to PERM-C20 | Tests, then a tester |
| DoD-35 Site password | PERM-3 to PERM-9, PERM-94, PERM-A20 | A direct request without the password to every address, then a tester with a new device |
| DoD-32 Reports and links | PERM-203 to PERM-211, PERM-S14 to PERM-S16, PERM-116 to PERM-118, ARCH-66 to ARCH-68 | A test reads what the writer and other readers receive, then a tester |

## 3. Architecture in short

The full text is in [spec/architecture.md](spec/architecture.md). These hold whatever tools are used:

1. The dice engine and the character limits are pure. They know nothing of pages, database, time or chance (ARCH-1, ARCH-2).
2. The server throws every die (ARCH-3).
3. The server or database checks every read and change. What no row of the permission table allows is refused (ARCH-4).
4. One place turns a roll into what a player may see (ARCH-6).
5. Code that knows a provider stays in its own folder, so it can be replaced (ARCH-7).
6. A request that arrives twice counts once (ARCH-50 to ARCH-54).

The owner chose the tools. The comparison behind them is in section 7 of that file.

## 4. How it is checked

**Order.** Tests are written from these files before the code, by an agent that has not seen the code. Then another agent builds. A third one, which wrote neither, reviews the result against the specification.

**Gates on every pull request.** It cannot merge while one fails.

| Gate | Catches |
| --- | --- |
| Type check and linter | Mistakes in the code |
| Tests of the rules | A changed dice, limit or price rule |
| Tests of the permission table | A right that is too wide or too narrow |
| Accessibility check | WCAG 2.2 AA errors |
| Search for secrets, also before each commit | Keys and passwords |
| Review by the owner | Everything else |

**Does a test notice?** In each turn, at least three rules are broken on purpose, one each for dice, limits and permissions. A test must fail each time. The result goes into the devlog.

**Three turns.** Each starts with a change to this file and ends with a tag.

| Turn | Dates | Builds | Ends with |
| --- | --- | --- | --- |
| 1 | 28 December to 4 January | Dice engine with all cases, dice tray, dice rules page, footer with logo and notices, privacy policy, data retention and removal, terms, accessibility page, contact form, the site password, online. The quiet copy for ARCH-102 | `v0.1.0`, DoD-1, DoD-2, DoD-35 without invite and emailed links |
| 2 | 5 to 9 January | One complete path: sign up, join, make a character, approval, roll, live log, difficulty, the mark for mature content | `v0.2.0`, DoD-3 to DoD-7, DoD-34, the rest of DoD-35, DoD-9 for the rows built so far, DoD-24 without its deadline part |
| 3 | 10 to 14 January | XP, leaving, notes with the tool to hide one, homebrew list, dashboard, privacy, account deletion, then the map. If all of that passes and time is left before 14 January: the features of DoD-25 to DoD-33, in the order of framing.md | `v0.3.0`, DoD-8, all of DoD-9, DoD-10 to DoD-19, DoD-36. DoD-25 to DoD-33 only for what was built |
| Last check | 14 to 17 January | A real session, a separate testing round, the report. Nothing new | `v1.0.0`, DoD-20 to DoD-24 |

**Turn 1 comes in two parts.** First the dice engine, the tray, the dice rules page, the footer without its legal links, and the site password. Then the legal pages, the contact form and going online, with the tag. Until the second part is built, only the page and the request for the site password are open without it, and no page links to what is not there.

**The features of DoD-25 to DoD-33** wait until everything else in turns 1 to 3 passes. If they do not fit into turn 3, they come after 18 January. Until each is built, everything about it is left out: its pages, links and buttons, its rows of the permission table, and its data in the policy and the download. A tutorial never names a feature that is not there. Addresses of other sites stay plain text until reports (DoD-32) and blocked accounts (DoD-33) are built.

The set-up of the repository, `CLAUDE.md` and the gates come before turn 1. Real people sign up only after DoD-15 to DoD-17 pass. On 9 January the owner decides about cuts, in the order of framing.md. Before those, four small things can go without breaking the rest: reading sheets offline (ARCH-36), seeing two versions side by side after a conflict (CHAR-72, the older save is then refused and the typed text kept), linking homebrew entries again on a return (CHAR-60), and cleaning imitated fonts and piled accents (CHAR-77, 1 and 3).

## 5. Known pitfalls

| Pitfall | What prevents it |
| --- | --- |
| A rule is guessed. Likely ones: one Willpower for each roll, a rerolled skull that loses its −1, messy decided by any hunger 10 | The cases in dice-rules.md. Unclear means ask |
| Limits differ between page and server | Written once, the same C-T cases on both sides |
| A hidden difficulty leaks through a colour, a badge, a live update, the damage of a weapon or the download | DICE-43 to DICE-48, K5, K6, tested on what the browser receives |
| A private story note leaks through an answer, a search, a log, the map or a snippet | PERM-113, PERM-181, PERM-182 to PERM-185, DATA-61, tested on what the browser receives |
| A roll or purchase counts twice after a lost answer | Keys for requests, DICE-59 to DICE-68 |
| A player and the Storyteller overwrite each other, or block each other | Versions for each part, CHAR-71 to CHAR-73 |
| A login link leads to another site | PERM-27 |
| The app sleeps or is paused when a grader opens it | A database that wakes by itself, and a quiet copy that tests it over days (ARCH-86, ARCH-102) |
| Verification mails land in spam | ARCH-103: cannot be ruled out without a domain. The page says to look there. Tested before turn 2 ends |
| Features grow one by one, and promised ones are missing | A new request changes framing.md first |
| A button is missing and nobody says why | A disabled action has its reason beside it |

## 6. Where the specification adds to the design

The design files stay as approved, except one new row for a result in `look.md` and one for a rule in `dice.md`. These points were missing there or did not agree. They are built as written here.

| Point | Rule |
| --- | --- |
| Buttons to delete a draft, a copy or a character without a player, and a link on the map | PERM-Q11, CHAR-9 |
| "Roll for this character" for the Storyteller, on the dashboard card and the sheet | DICE-96 |
| A sign on the sheet and the dashboard card, and a notice, when Health or Willpower is full and that takes dice | CHAR-81 |
| A fifth switch on the dice rules page: "Full trackers take no dice" | Dice rules 2 |
| The look of a minor success | `design/look.md` |
| Limits that stay when the Storyteller edits an approved character | C-28 |
| "Continue this roll" in the log, after the panel was closed | DICE-33 |
| A draft with a missing power or empty story can be sent. The page lists what is missing. Two states of the chronicle page say otherwise | CHAR-22 |
| An invite link serves any number of people. One state says "used up" | PERM-53 |
| The promise to remove a copy after 30 days is not shown in this version | Framing, extras |
| "Keep me logged in" stands only at the login, not at sign-up | PERM-25 |
| The footer also says that this is not official material | DATA-93 |
| A character with more XP buys Blood Potency in the origin step | CHAR-13 |
| The features of DoD-25 to DoD-34 and DoD-36 have a design text, but no mockup yet. The mockups come, and the owner approves them, before they are built | `design/chronicle.md`, sections 8 to 11, `design/dice.md`, section 5 |
| A number past a limit is changed to the limit with a note. The mockup of the tray and `design/dice.md` have an error and a Roll that is off. Those stay only for a text that is not a number | DICE-18 |
| A button "Rouse check" beside Hunger, an award to several characters, and a weapon in the roll panel. The mockups show none of them yet, and still have damage as a text | CHAR-82, CHAR-42, CHAR-4, DICE-120 |

## 7. Decisions and changes

| Date | What | By |
| --- | --- | --- |
| 27 December 2026 | First version, written from the approved framing and design. The owner merged it, which accepts the recommended answers at the end of each file, also the weekly copy of the database | The owner |
| 27 December 2026 | Runs on Vercel, Neon, Better Auth and Brevo, without buying a domain. Neon, because it can restore an earlier state | The owner |
| 27 December 2026 | A net score below 0 is always shown as bestial. Below the difficulty without that is a plain failure | The owner |
| 27 December 2026 | A crit that misses the difficulty is a minor success, and the Storyteller decides what it is worth | The owner |
| 27 December 2026 | A rerolled 10 that shows 10 again offers another bonus die | The owner |
| 27 December 2026 | One character for each player in a chronicle. Extra ones stay drafts outside it. Two at different tables can come when a chronicle has several tables | The owner |
| 27 December 2026 | The Storyteller can roll for a player's character | The owner |
| 27 December 2026 | Only the Storyteller adds homebrew merits after approval | The owner |
| 27 December 2026 | A fifth homebrew rule ignores trackers full of damage. With it off, as in default V5, they take 2 dice by themselves, and player and Storyteller are told | The owner |
| 27 December 2026 | A Caitiff can start with any Discipline, also Thin-Blood Alchemy. A new Caitiff has Suspect 1 and no Status | The core rulebook, pages 107 and 282 to 287, which the owner showed |
| 27 December 2026 | The log and the roll panel use the same words for a full tracker (DICE-98) | Agents, after a trial of the skill for tests |
| 27 December 2026 | Other players see nothing of a character's Heal and Remorse rolls. The Storyteller sees all | The owner |
| 28 December 2026 | The Storyteller can link private notes about characters, places, events and other things as a knowledge graph (DoD-25) | The owner |
| 28 December 2026 | A tutorial for players and one for Storytellers, not while creating a character. Each appears once, and a button with a menu of its sections brings it back (DoD-26) | The owner |
| 28 December 2026 | Both are built only if time allows, after everything promised | The owner |
| 28 December 2026 | A Rouse check button on the sheet, and XP for several characters at once. Both belong to what must be ready | The owner, from proposals of the agents |
| 28 December 2026 | Saved rolls, and sessions in the roll log with a recap, only if time allows (DoD-27, DoD-28) | The owner, from proposals of the agents |
| 28 December 2026 | The weapon in use counts in the roll. It belongs to what must be ready | The owner |
| 28 December 2026 | Shared equipment and shared notes for the group, with who changed what. Modifiers for a scene, also from homebrew. Snippets that the Storyteller shows to players (DoD-29 to DoD-31) | The owner |
| 28 December 2026 | The Storyteller marks a part of a note to share it. Shared texts can be reported (DoD-32). Text only for now: images come later, after advice on the law | The owner |
| 28 December 2026 | The third strike for breaking the terms blocks an account. It can start no chronicle and open none of its old ones, but can appeal and be deleted. Its address stays on a block list for good, also after the deletion (DoD-33). A chronicle can be marked as having mature content (DoD-34) | The owner |
| 28 December 2026 | Reports and blocked accounts come together, and first among what is built if time allows. Until then the contact form takes reports. The mark for mature content belongs to what must be ready | Agents, until the owner merges it |
| 28 December 2026 | Confirmed sexual content about a minor blocks the account the first time, without three strikes. Strikes of a deleted account count for 1 year | Agents, until the owner merges it |
| 28 December 2026 | Those of DoD-29 to DoD-32 are built only if time allows, in the order of framing.md | Agents, until the owner merges it |
| 28 December 2026 | The damage of a weapon is how far the roll beats the difficulty plus the number of the weapon | The owner |
| 28 December 2026 | Links to other sites open on purpose and show nothing inside the app (ARCH-66 to ARCH-68) | Agents, until the owner merges it |
| 28 December 2026 | The app offers no way to download texts or images by others. The download of one's own data stays | The owner. That one's own data stays, and that marking text is not switched off: agents, until the owner merges it |
| 28 December 2026 | The terms get a disclaimer (DATA-88). It comes beside the reports, not in place of them | The owner asked for the disclaimer. That the reports stay: agents, until the owner merges it |
| 28 December 2026 | The policy names the site and a contact form, not the owner (DATA-Q1). A page says how long data stays and how to have it removed (DATA-76, DATA-77) | The course instructor. How the page works: agents, until the owner merges it |
| 28 December 2026 | One shared password stands in front of the site (DoD-35, PERM-3 to PERM-9) | The owner, after advice of the course instructor. That the legal pages and the contact form stay open was on the card the owner answered. The details: agents, until the owner merges it |
| 28 December 2026 | How all of these work in detail: PERM-170 to PERM-181, `spec/tutorials.md`, PERM-58, PERM-59, PERM-182 to PERM-220, ARCH-66 to ARCH-68, DATA-67, DATA-68, CHAR-4, CHAR-42, CHAR-82, DICE-100 to DICE-131 | Agents, until the owner merges it |
| 28 December 2026 | Building starts, four days before the plan | The owner |
| 28 December 2026 | Case A20: a crit at a net score of 0, decided at the table, reads "Failure" with the crit flag. Section 12 of the dice rules already said so | Agents, until the owner merges it |
| 28 December 2026 | Turn 1 comes in two parts. A counter against abuse holds one row for each try, so that "within 15 minutes" is exact (DATA-18). Rolls in the tray go on without counting when the database cannot be reached (ARCH-92) | Agents, until the owner merges it |
| 29 December 2026 | A number past a limit is changed to the limit with a note, and no longer blocks Roll (DICE-18). A button of a stepper at its limit says so when pressed (ARCH-78) | The owner, for the tray. The details, and the same for the steppers of other pages: agents, until the owner merges it |
| 29 December 2026 | Empty dice count as 1. Empty Hunger, an empty modifier and an empty difficulty count as 0, and a difficulty of 0 is "None" (DICE-16, DICE-18) | The owner. That a difficulty of 0 is "None": agents, until the owner merges it |
| 29 December 2026 | A decimal number is rounded down (DICE-18) | The owner. That a comma works too, and that no note appears: agents, until the owner merges it |
| 29 December 2026 | One broken connection does not mean that the database cannot be reached: every try still counts (ARCH-92) | Agents, until the owner merges it |
| 29 December 2026 | A credible report of sexual content about minors goes to the Israeli line 105 without proving it first (PERM-218). Once the account is deleted, its entry on the block list is checked once a year (PERM-221, DoD-33) | The owner agreed to both. How they work in detail: agents, until the owner merges it |
| 29 December 2026 | The one who reported a text learns whether something was done, not what (PERM-208, DoD-32). The writer learns the reason only with the decision (PERM-206) | The first: the owner. The second: the owner agreed. The wording: agents, until the owner merges it |
| 29 December 2026 | A small tool hides a shared note after a message through the contact form. It is built in turn 3 together with notes (DoD-36, PERM-222) | The owner agreed. How it works: agents, until the owner merges it |
| 29 December 2026 | No legal adviser is needed for DATA-Q3 and DATA-Q4 while only the owner's own group gets in with the shared password. Both come back before the site opens to others | The owner |
| 29 December 2026 | Part two of turn 1 starts: the legal pages, the contact form, the health address, the daily job and what going online needs. The legal pages name only what the app does today (DATA-78) | Order: the owner, by merging part one. DATA-78: agents, until the owner merges it |
| 29 December 2026 | How the contact form, its limit of links, forwarding, the health address, the daily job and the build of the host work in detail (DATA-83, DATA-86, ARCH-90, ARCH-91, ARCH-108, PERM-4). The quiet copy runs no daily job (ARCH-102) | Agents, until the owner merges it |
| 29 December 2026 | A locked count makes people wait 5 seconds and lets no wrong password go uncounted (PERM-6) | Agents, until the owner merges it |
| 29 December 2026 | A request of more than 256 KB is refused, and a server that stood still does not take the database for unreachable (ARCH-92). A contact message sent again with the same id is the question whether it arrived (ARCH-53). Mails that always fail do not hold up the others (DATA-83) | Agents, until the owner merges it |
| 29 December 2026 | The privacy policy and the page on data retention say that rolls from a sheet will be stored later, beside the sentence that rolls in the tray are never stored (DATA-78) | The owner found the gap. The wording: agents, until the owner merges it |
| 29 December 2026 | Before data is sent, corrected or removed, the one who asks must be the one it is about, shown through the email that is stored with the data (DATA-77) | The owner. How it is shown, what happens without an email, and the two new hints beside the email in the contact form, which differ from the mockup: agents, until the owner merges it |
| 29 December 2026 | A review of the privacy policy: the wait after too many tries counts as a decision by a machine (DATA-72), the cookie holds its end and a signature (DATA-63), counters can stay a day longer (DATA-44) | The owner asked for the review. The texts: agents, until the owner merges it |

### Open questions

None that change the game are left. The smaller ones stand at the end of each file with the answer that counts. The owner can still change one, and that is a new line in the table above.
