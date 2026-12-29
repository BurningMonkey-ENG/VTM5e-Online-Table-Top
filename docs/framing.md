# Framing: V5 Table

Approved by the owner on 27 December 2026. Later changes are named in the devlog.

## 1. Problem

Our table plays Vampire: The Masquerade 5th Edition (V5) with homebrew dice rules. Play is slow, rule mistakes happen, and characters are not within reach everywhere. This takes time from the story, for players and Storytellers alike.

## 2. Users

- **Players** keep a sheet, roll, take notes and spend experience points (XP).
- **Storytellers** (game masters) run a chronicle (campaign), compare sheets, see all rolls and map relationships. If time allows, they also link their own notes about the story.

## 3. What the app does

V5 Table is a free web app with character sheets, a dice roller for the table's rules and a shared roll log. Its parts are a web client, accounts, a database, a server API and live updates.

## 4. Scope

**Must have by 18 January 2027**

| Feature | Checked by |
| --- | --- |
| Homebrew and default V5 dice, tray without an account | DoD-1 to DoD-4 |
| Accounts | DoD-5 |
| One shared password in front of the site | DoD-35 |
| Sheets: creation steps, limits, approval, trackers, weapons and equipment | DoD-6, DoD-7 |
| XP: awards, spending, undo, log | DoD-8 |
| Chronicles: invites, permissions, live log | DoD-3, DoD-7, DoD-9, DoD-10 |
| A mark for chronicles with mature content | DoD-34 |
| Player notes *, and a way to hide a reported one | DoD-11, DoD-36 |
| Storyteller dashboard * | DoD-12 |
| Homebrew list for each chronicle * | DoD-13 |
| Relationship map, small version * | DoD-14 |
| Privacy and legal pages | DoD-15 to DoD-17 |
| Final report * | DoD-22 |

\* Promised in the approved proposal.

**If time runs short,** cut in this order: the map (DoD-14), the homebrew list (DoD-13), then opening two sheets side by side (part of DoD-12). Decide on 9 January. A cut feature moves to "Later" here with the date and reason, and its check no longer counts. Dice, permissions, privacy, the gates and the steps of the path are never cut.

**Small versions:** the map has characters, NPCs and factions, links with a type, and hiding a node or link. Locations, havens and link notes come later on the map. Story notes, if they are built, are private and not part of the map. The dashboard opens two sheets, not four.

**Extras**

| Extra | Choice |
| --- | --- |
| Storyteller notes on sheets | Keep (DoD-9, DoD-15) |
| Several tables for each chronicle | Later |
| File import, spreadsheet export | Later. The data download stays |
| Requests to remove a left-behind character | Later. Until then, a contact form |
| XP from earlier play | Keep (DoD-6) |

**Also later:** roll log filters. Images in notes and snippets, without a way to download them, which need an answer from an adviser about the law first (DATA-Q3). Until then the app holds text only. Links to other sites come together with reports.

**If time allows, in this order:** a button to report shared texts (DoD-32) together with blocked accounts (DoD-33), story notes linked as a graph (DoD-25), snippets that the Storyteller shows to players (DoD-29), tutorials for players and Storytellers (DoD-26), modifiers for a scene (DoD-30), saved rolls (DoD-27), sessions in the roll log with a recap (DoD-28), a coterie page with shared equipment and notes (DoD-31), Storyteller rolls for NPCs and hidden rolls, house prices for XP, then the "Later" extras.

## 5. Definition of done

A tester who did not write the code checks each item. Everything in it must be seen.

- **DoD-1. Dice rules.** `docs/dice-rules.md` holds all cases: the 72 from P1 to E8, and those for switched rules, difficulty at the table, trackers full of damage, the second die of a Rouse check and weapons. Each has a test with the same id, and all pass when the tester runs them.
- **DoD-2. Tray.** After the site password, a visitor without an account rolls 5 dice, 2 of them hunger. The result matches a count by hand.
- **DoD-3. Sheet roll.** A player rolls from an approved sheet. The log shows what made the pool. The Storyteller sees it within 5 seconds, without reloading. The player adds a bonus die when a 10 offers one, and rerolls with Willpower, which marks 1 superficial damage. A roll with a weapon shows its damage once it is known that the roll passed. The Storyteller switches the chronicle to default V5, and the next roll in the log says so. Players can read the homebrew rules. The Storyteller switches a single one off, and the next roll follows that.
- **DoD-4. Hidden difficulty.** The Storyteller hides a difficulty. The player's browser receives only that one exists, not its number or whether the roll passed. The one exception is a net score below 0, which fails under every difficulty. In a chronicle that decides difficulties at the table, the app shows no difficulty at all, and rolls show the net score.
- **DoD-5. Accounts.** A new user signs up, verifies the email, logs in by username and by email, and resets the password. Sign-up asks to confirm an age of 16 or older. Without "Keep me logged in", closing the browser ends the login.
- **DoD-6. Creation.** A new player completes every step without help. Dots stop at the limits in `docs/character-rules.md`, and the server refuses a request beyond them. XP from earlier play can be entered, and the Storyteller sees the amount before approving.
- **DoD-7. Approval.** A player joins by invite link and sends a character. The Storyteller approves it. The player can then change trackers, weapons, equipment and story texts, but not dots. The player rolls a Rouse check from the sheet, and Hunger follows the die. Another player sees nothing of it.
- **DoD-8. XP.** The Storyteller awards XP to three characters at once, one player buys a dot at the shown price, and the Storyteller undoes it. The log shows every step. Buying needs no approval. The Storyteller gets a notice of each purchase and acknowledges it.
- **DoD-9. Permissions.** A tester tries each action in the permission table in `docs/spec/permissions.md` as player, Storyteller and outsider, by direct request. Only allowed ones succeed.
- **DoD-10. Leaving.** A player leaves with an approved character. They have a draft, and the Storyteller has a copy and a notice. Deleting a chronicle turns its players' characters into drafts. An archived chronicle is read-only.
- **DoD-11. Notes.** A player writes one private note, one for the Storyteller and one for the chronicle. The Storyteller sees the second and third, another player only the third, and an outsider none.
- **DoD-36. Hide a note.** Someone reports a shared note through the contact form. The person who runs the site hides it with a tool on their own computer. Everyone but its writer stops receiving it. The writer reads that it is being checked, but not why. The tool can show the note again or remove it.
- **DoD-12. Dashboard.** The Storyteller sees Health, Willpower, Hunger, Humanity and XP for four characters. Two full sheets open beside the live log.
- **DoD-13. Homebrew list.** A player picks a merit that the Storyteller added, marked as homebrew. The Storyteller ticks which numbers of dots an entry has, such as 1, 2 and 3, or only 2 and 4. It costs all its dots and gives what the Storyteller wrote for the dots on the sheet. Once retired, it stays on that sheet but cannot be picked.
- **DoD-14. Map.** The Storyteller links two characters and a faction, then hides one link and one node. A player on a phone sees the map without them.
- **DoD-15. Data download.** The download holds the user's account, characters and notes. It names characters with Storyteller notes, but not the text. It holds no note, snippet, recap or coterie text that someone else wrote, and no page offers to save one.
- **DoD-16. Account deletion.** A user confirms by emailed link and login. Login then fails and unshared notes are gone. A character in someone else's chronicle stays, without its player.
- **DoD-17. Legal.** Every page links to the privacy policy. For each kind of data it says why it is needed, who sees it, how long it stays and what the risk is. Users get a notice when it changes. A page on data retention and removal says how to have data removed, also without an account. The contact form delivers a message without showing the owner's address. The Dark Pack logo is shown, and no page shows Paradox's notice twice.
- **DoD-18. Phone.** A tester does DoD-3, DoD-7 and DoD-8 by touch at 360 pixels wide. No page scrolls sideways.
- **DoD-19. Accessibility.** An automatic check finds no WCAG 2.2 AA errors on login, dice tray, sheet, creation, chronicle, roll log and dashboard. A tester does DoD-3 by keyboard, then with a screen reader. In a greyscale screenshot, a person new to the app points out every hunger die.
- **DoD-20. Real session.** A Storyteller and at least two players play for at least 2 hours, on at least one phone and one computer. Each player makes at least 5 rolls. After a reload, every roll, tracker change and XP entry is still there. Nobody had to leave the app to continue.
- **DoD-21. History.** At least three spiral turns each show a specification change, a devlog heading and a Git tag. Commits fall on at least 5 days over at least 2 weeks.
- **DoD-22. Documents.** A new person runs the app using only `README.md`. `CLAUDE.md` is in the root, under 200 lines. `docs/report.md` exists.
- **DoD-23. Gates.** A test pull request with a type, lint or test error cannot merge. A commit with a fake secret is blocked.
- **DoD-24. Online.** After the site password, the app opens at the address in `README.md`, from a device that never used it. The owner gives the graders the password outside the repository, and `README.md` says that they have it from the owner. The repository opens without a login, and the graded version is on `main` with a tag before 18 January 2027.

- **DoD-34. Mature content.** The Storyteller marks a chronicle as having mature content. A visitor with the invite link reads that before joining, and joining asks to confirm it. Players who are in it already get a notice.
- **DoD-35. Site password.** Someone who opens the address, an invite link or an emailed link on a new device sees only a page that asks for the shared password. With a wrong one nothing else opens, also not by a direct request. With the right one they land where they were going. The legal pages and the contact form open without it. The password is not in the repository.

The next nine count only if the feature is built before 18 January. The owner decided this on 28 December 2026.

- **DoD-25. Story notes.** The Storyteller writes a note about a place and one about an event, and links both to an approved character, one link with words of their own. The graph shows the three, and from each one the Storyteller reaches the others. The list shows the same links as sentences. A player's browser receives nothing of it, also not that it exists. The one exception is the sentence in the data download that names a character with Storyteller notes (DoD-15).
- **DoD-26. Tutorials.** A person new to the app goes through the player tutorial, and another through the Storyteller tutorial, each in under 5 minutes, and then does what a step describes without help. Each tutorial appears by itself once, and never while creating a character. Afterwards a button opens a menu of its sections, and each one opens from there.
- **DoD-27. Saved rolls.** A player saves the picks of a roll under a name. After a reload, one tap on the name picks the same traits again, with the dots of today. Nothing is rolled until the player presses Roll.
- **DoD-28. Sessions.** The Storyteller starts a session and ends it. The log shows its rolls together under its name and date. The Storyteller writes a recap. Players read it only after it was shared.
- **DoD-29. Snippets.** The Storyteller takes a part of a story note and shows it to one of two players. That player reads exactly this part, and nothing of the rest of the note. The other player's browser receives nothing. After the Storyteller takes it back, nobody but the Storyteller can read it.
- **DoD-30. Modifiers for a scene.** The Storyteller gives two characters −1 die for a scene, and a player switches on a homebrew entry for the scene. Their next rolls contain these parts by name, until the Storyteller ends the scene.
- **DoD-31. Coterie page.** Two players and the Storyteller change the same list of equipment and the same note. The history says who changed what and when, with the old and the new text, and an older version of the note can be brought back.
- **DoD-32. Reports.** A player shares a note with a link to another site. Another player opens the link and first sees where it leads. They report the note. It is gone at once for everyone but its writer, who reads that it was reported, but not why or by whom. After the decision the writer reads what was decided and why. The one who reported reads only whether something was done, not what.
- **DoD-33. Blocked accounts.** The first and second time that something of an account is removed for breaking the terms, its owner reads "Strike 1 of 3" and "Strike 2 of 3". The third blocks the account: it can start no chronicle and open none of its old ones. The person can appeal, download their data and delete the account. The same email can never sign up again, also after the deletion, unless an appeal was accepted or the yearly check took the address off the list.

## 6. Out of scope

- Native mobile app, voice or video, tactical maps
- Other editions of the game
- Payments
- Rulebook text and official art, except the required logo
- Automatic effects from crits or bestial failures

## 7. Assumptions and open questions

These answers are proposals. Approving this document accepts them, except where the owner changes one.

| # | Question | Recommended answer |
| --- | --- | --- |
| Q1 | Is the scope in section 4 right? | Yes |
| Q2 | May the owner's own material be used? | Only name lists and our own dice drawings, named in the commit |
| Q3 | Are the name and the look right? | Yes |
| Q4 | Who sets a difficulty? | Only the Storyteller |
| Q5 | Is there a list of homebrew merits? | Start empty |
| Q6 | Which host and database? | Decide with the specification. The app must never need waking by hand |
| Q7 | Can a group test before the deadline? | Assume yes, by 14 January. DoD-15 to DoD-17 must pass first |
| Q8 | Which open source licence, if any? | Choose with the specification |
