# Devlog

The newest entry comes first.

## 2026-12-29: Turn 1, part two: legal pages, contact form and what going online needs

- **Goal:** everything that has to stand before the app goes online. Going online itself still needs the owner.
- **What the agent did:** built the privacy policy, the page on data retention and removal, the terms, the accessibility page, the contact form, the health address, the daily job, and the settings for Vercel. Closed the gap in the count of wrong passwords that part one left open (PERM-6). The lead agent built. A second agent wrote the tests before that, from the specification and the names of the functions. A third reviewed the result.
- **Instructions that mattered:** from `CLAUDE.md`: the specification first, then tests, then code, then a review by someone else. From the end of part one: fix PERM-6 before going online.
- **What went wrong:** the review found that one contact message with 100,000 piled accents stopped the server for 10 seconds. During that time the app took the database for unreachable, and in 2 of 4 trials about 1,200 wrong passwords passed uncounted. The message needed no site password. Long piles are now cut before they are sorted. The review also found five smaller points, among them that 100 mails which always fail would have blocked every newer one, and that nobody had to delete the copies in the mailbox although the policy promises it. A second review found that very large requests did the same: 30 bodies of 4 megabytes at once let up to 330 wrong passwords pass. So requests over 256 KB are now refused, and the cause is closed too: a server that was busy itself no longer believes that the database is gone. A third review found that this fix would have locked everyone out on a host that pauses the server, and that a connection which breaks during a stop still opened the gap. Now the server asks the database once more after a stop. A fourth found one rare case of that left, with six broken connections in a row, and proposed the line that closes it. All are fixed. The lead agent wrote the tests for these fixes, and changed one selector of a test that had not known the closed dialog in the tray.
- **Changed before the merge:** the owner noticed that "Rolls in the dice tray are never stored" reads like a promise about every roll, although rolls from a sheet will be stored. Both pages now say that too (DATA-78). The lead agent wrote the text and the check for it. Then the owner asked for a fresh agent to review the policy for text that sounds machine-made. It found little of that, but several claims that were not quite true: "no machine makes decisions", although the app makes an address wait, a cookie "that tells nobody apart", and a mailbox that could have kept copies for 7 months. They are corrected. The owner also decided that a request about data is answered only after a check that the one who asks is the one it is about (DATA-77).
- **Rules broken on purpose** (skill `break-rules`), one at a time, each put back. A test failed every time:

| Id | What was broken | Tests that failed |
| --- | --- | --- |
| DATA-86 | 6 links instead of 5 | 5, all DATA-86 |
| DATA-86 | 6 messages in an hour instead of 5 | 5, among them ARCH-51 |
| PERM-A2 | The row for contact messages was gone | PERM-A2 |
| PERM-6 | No limit for waiting at a locked count | PERM-6 |
| ARCH-51 | A message sent twice was not recognised | ARCH-51 |
| DATA-43 | A message that must stay longer was deleted | DATA-43 |
| CHAR-77 | 4 accents instead of 3 | 3, among them CHAR-T6 |

The dice rules did not change since part one, where W2, T5 and DICE-45 were broken.

- **Decisions:** the agents propose: the legal pages name only what the app does today (DATA-78), a mail goes out once a day, and only `main` is built at Vercel. The policy names Gmail for the mailbox, which the owner has to confirm. Not tried yet: Vercel, Neon, Brevo, a real phone and a screen reader.

## 2026-12-29: Turn 1, part one: dice engine, dice tray and site password

- **Goal:** start building with the part that everything else needs: the dice, and a site that is closed to strangers before it goes online.
- **What the agent did:** built the dice engine, the dice tray, the page with the dice rules, the footer and the shared password (DoD-1, DoD-2, DoD-35 as far as the pages exist). The lead agent built. A second and a third agent wrote the tests before that, from the specification and the names of the functions alone. A fourth reviewed the result, and a fifth tested the fixes.
- **Instructions that mattered:** "start building but we are likely to do it tomorrow". So nothing went online, and no step waited for the owner. Later "why not test it via second agent?". From `CLAUDE.md`: three roles, three agents.
- **What went wrong:** the first version let someone around the limit for wrong passwords. 8,000 tries at once filled the connections to the database. The app took that for a database that cannot be reached, and answered 7,595 of them without counting. The test had tried only 20 at once. Now 4,000 tries give 10 answers. The review found eight smaller points, such as "Try again" that rolled with the old numbers. The first fix had mistakes of its own: a database that hangs would have locked everyone out, and two addresses could have blocked each other. The lead agent fixed these and asked for the merge although no other agent had read that round. The owner asked why not. The second reading found that the fix had opened a new gap: one broken connection stopped the counting for everyone for 5 seconds, and in a test 27,547 wrong passwords passed uncounted. The next fix closed it for open connections, and a third reading found that it was still open for one that breaks while it opens. A separate agent wrote the tests for these. The last reading, after PR 12 and PR 13 were merged in, found nothing that has to change before the merge.
- **Changed before the merge:** the owner tried the roll on another page, preferred how it treats a number past a limit, and wanted the same in the tray. It is now changed to the limit with a note, and no longer blocks Roll (DICE-18). A separate agent wrote the tests before the change. After that the owner decided that empty dice count as 1 and other empty fields as 0. So an empty field no longer blocks Roll either. The agents read a difficulty of 0 as "None". The lead agent changed the tests for that last point. At last the owner decided that decimal numbers are rounded down. A separate agent wrote the tests for it. A review found that a difficulty of 0.5 showed a wrong note, and that a negative number was changed under the fingers of the person typing it. The lead agent fixed both and changed the tests for the second.
- **Rules broken on purpose** (skill `break-rules`), one at a time, each put back. A test failed every time:

| Id | What was broken | Tests that failed |
| --- | --- | --- |
| W2 | A rerolled skull lost its −1 | 7, among them W2, W8, E8 |
| T5 | Any hunger 10 made a crit messy | 13, among them B8, H31 |
| DICE-45 | A player received by how much a hidden difficulty was missed | 7, among them A16, A17 |
| PERM-6 | 11 wrong tries instead of 10 | 4, all PERM-6 |
| PERM-A12 | A visitor could change a password | PERM-92 |
| PERM-A3 | A visitor could not roll in the tray | PERM-A3 |

- **Decisions:** the owner said that building starts. The owner also chose that numbers past a limit are corrected. The agents propose: turn 1 comes in two parts, and case A20. The files with the code of the pages open without the password, because the same code is public in this repository. Not built yet: the legal pages, the contact form, the daily job that deletes ended counters, and going online. No real phone and no screen reader has been tried. To fix in part two, before going online: when the lock of one address stays taken for over 5 seconds on a server that just started, wrong passwords go uncounted for 5 seconds (PERM-6). The last review showed this and tried a small fix: give up the lock after half a second, and ask people to wait.

## 2026-12-29: Which model does what

- **Goal:** split work between stronger and cheaper models, without making tests or reviews weaker.
- **What the agent did:** added a table to `CLAUDE.md`, set Opus in `spec-tests` and `spec-review`, and wrote the reasons in `docs/decisions/0002-skills-and-mcp.md`.
- **Instructions that mattered:** the owner wanted a skill that splits work and chooses the model, and asked to decide on testing and checking before the table was added.
- **What went wrong:** the agent first guessed the wrong skill. The one the owner then linked is about testing and chooses no models. So nothing was installed. A second agent found that the first table gave risky parts such as deletion and XP to the cheaper model by default. That is fixed, and the fix was not reviewed again. The split has not been tried in real work yet.
- **Decisions:** the owner asked for the split. Who gets which model is the agents' proposal until the owner merges it.

## 2026-12-29: No legal adviser while the site is only for one group

- **Goal:** settle the two open questions about the law (DATA-Q3, DATA-Q4).
- **What the agent did:** marked both as answered for now, and wrote down when they come back: before the site opens to people outside the group, or before images.
- **Instructions that mattered:** the owner's remark that the shared password keeps the site to their own group, so these questions need no work.
- **What went wrong:** nothing. The rules for a report of sexual content about minors stay, because a password does not change what to do in such a case.
- **Decisions:** the owner decided that no adviser is needed now. The agents wrote when to ask again, until the owner merges it.

## 2026-12-29: What both sides of a report are told, and a tool to hide a note

- **Goal:** a report should not warn the writer too early, nor tell the one who reported how someone was punished.
- **What the agent did:** the writer first reads only that the text is being checked, in the same words for every reason. The one who reported reads whether something was done, not what (DoD-32, PERM-206, PERM-208). A small tool hides a shared note after a message through the contact form, from turn 3 on (DoD-36, PERM-222).
- **Instructions that mattered:** "we can tell the reporter that an action is being taken but i'm not sure we can tell them what action", and "please do add the missing point to the spec and pr".
- **What went wrong:** the older text told the writer the reason at once, and told both sides the whole decision. A second agent reviewed that part and found three points, among them that the list of what is never sent did not name the reason. A third agent reviewed the tool and found five, among them that a restored backup would have brought a hidden note back. All are fixed, and the last fixes were not reviewed again.
- **Decisions:** the owner decided what the one who reported learns. The owner agreed that the writer learns the reason only with the decision, and to the tool. How the tool works is the agents' proposal until the owner merges it.

## 2026-12-29: Whom to call, and a yearly check of the block list

- **Goal:** close two gaps that the instructor's answers left open.
- **What the agent did:** wrote down that a credible report of sexual content about minors goes to the Israeli line 105 without proving it first, what to tell and ask there, and that nobody opens a link (PERM-218). Added a yearly check of the entries on the block list whose account was deleted (PERM-221).
- **Instructions that mattered:** the owner's "sounds like a good idea" to both points.
- **What went wrong:** the older text sent a case to the police only once it was confirmed, which could lead the owner to open such content. A second agent reviewed the text and found six points, among them that a block would have told the writer the reason before 105 had answered. All are fixed, and the fixes were not reviewed again. The owner also had no tool to hide a shared note before reports are built. The entry above closes that.
- **Decisions:** the owner agreed to both points. The details are the agents' proposal until the owner merges it. No adviser has read them, so DATA-Q3 and DATA-Q4 stayed open at that time.

## 2026-12-28: Protected main, and made commits format themselves

- **Goal:** no merge while a check fails, and fewer checks that fail only because of format or the wrong Node version.
- **What the agent did:** gave the owner the steps for GitHub and checked the result there. Commits now format their own files. `npm ci` stops on any Node version except 24, and `CLAUDE.md` says where a cloud container keeps it.
- **Instructions that mattered:** the owner agreed to Node 24 for the cloud and to automatic formatting.
- **What went wrong:** the first plan was a hook of Claude Code that formats after each edit. A trial showed that cloud sessions do not run it, because they do not trust hooks from a repository. The Git hook works for everyone. A second agent reviewed it and found that it could commit an unrelated file when a folder is named like `[id]`, refused names in other scripts, and could be undone by the next commit. All are fixed and have a test. The cloud settings did not have to change either, because Node 24 was already installed there and only not used.
- **Decisions:** the owner made both checks required on `main` and switched on alerts for security holes and malware. The owner chose not to need an approval, because GitHub does not let people approve their own pull requests. How the formatting works is the agents' proposal until the owner merges it.

## 2026-12-28: One shared password in front of the site

- **Goal:** keep strangers out of a course project.
- **What the agent did:** specified a shared password that stands before everything except the legal pages and the contact form (DoD-35, PERM-3 to PERM-9). It is built in the first turn, before the app goes online.
- **Instructions that mattered:** the instructor's advice to "hide the site behind some simple auth", and the owner's yes to one shared password.
- **What went wrong:** in the first draft, the password would also have stopped the daily job that deletes old data, and anyone could have made the cookie by hand. A second agent found these and seven more points, also in the page on data removal. All are fixed, and the fixes were not reviewed again. There is no mockup of the password page yet.
- **Decisions:** the owner chose the shared password. The agents propose the details: 30 days for each browser, 10 wrong tries, and that a missing password stops the app from starting instead of opening it.

## 2026-12-28: The instructor's answers about the law

- **Goal:** put the answers of the course instructor into the specification.
- **What the agent did:** closed the question whether the policy may leave out the owner's name (DATA-Q1). Added a page that says how long data stays and how to have it removed, also for people without an account (DATA-76, DATA-77).
- **Instructions that mattered:** the site needs "a procedure for removing one's data from site upon request", explained in a "Data retention policy" document.
- **What went wrong:** two questions are only partly answered: the block list without an end (DATA-Q4), and what to do with sexual content about minors (DATA-Q3). A second agent reviewed it together with the next entry.
- **Decisions:** the instructor answered, and the owner passed it on. The agents chose the contact form instead of a mail address, because the owner's address stays hidden (DATA-84). Whether the site goes behind a password, as the instructor suggests for a course project, was for the owner to decide. The next entry has the answer.

## 2026-12-28: A disclaimer in the terms

- **Goal:** say clearly who is responsible for what people write.
- **What the agent did:** added a disclaimer to the content of the terms (DATA-88).
- **Instructions that mattered:** "could we just place a non liability disclaimer?"
- **What went wrong:** nothing in the text, but no adviser has read it. A second agent read it later and found nothing.
- **Decisions:** the owner asked for it. The agents kept the reports and blocked accounts beside it, because a disclaimer does not free a site from acting on what it knows.

## 2026-12-28: No way to download what others wrote

- **Goal:** shared texts should not leave the app through a button.
- **What the agent did:** wrote down that no page offers to download, export, print or copy a text by someone else, and took the texts of others on the coterie page out of the Storyteller's data download.
- **Instructions that mattered:** "lets block options to download text and images".
- **What went wrong:** the wish cannot be met in full. Nobody can stop a screenshot or marking text in a browser, so the specification says that and the pages for sharing tell people. A second agent found three places where the new rule was unclear, and they are fixed.
- **Decisions:** the owner asked for the block. The agents kept the download of one's own data, because privacy law gives people a right to it, and propose not to switch off marking text (DATA-Q6).

## 2026-12-28: Text only, with reports and links

- **Goal:** a smaller and safer first version of sharing.
- **What the agent did:** took images out of the specification and put them under "later". Reports now cover every text that people share, not only snippets. Added rules for links to other sites, and marked the damage of weapons as confirmed.
- **Instructions that mattered:** "we can stick to text only, but we still need an option to report", and the question whether links to images and other sources are allowed.
- **What went wrong:** the rules for images were written and reviewed on the same day they were dropped. The question about the law should have come first. A second agent then found six points in the new text. On the coterie page, a strike could have hit someone who only corrected a typo, and one false report could have silenced a person for days. All are fixed, and the fixes were not reviewed again.
- **Decisions:** the owner decided on text only, on reports, and that damage is how far a roll beats the difficulty plus the weapon. The agents propose that links are allowed but never loaded or shown inside the app (ARCH-Q5), and that reports come first among what is built if time allows.

## 2026-12-28: Blocked accounts and a mark for mature content

- **Goal:** if images can be shared and reported, someone has to be able to act on it.
- **What the agent did:** specified three strikes, blocked accounts, appeals, a block list for addresses, what happens with sexual images of minors, and a mark for chronicles with mature content.
- **Instructions that mattered:** emails are added "after breaking the rules over 2 times, from 3rd strike", "cannot start another table, and cannot access their old tables, but allow for appeal", and deleting the account "won't remove them from blacklist". Also "a toggle on the table to be noted as has mature content".
- **What went wrong:** in the first draft, one false report of the worst kind would have closed a Storyteller's account and archived every chronicle before anyone had looked. A second agent found this and six more points, among them that strikes could be wiped by deleting the account. All are fixed, and the fixes were not reviewed again. The first draft also deleted closed accounts after 30 days. The owner's later messages replaced that. What the law asks was not settled from summaries, and the owner checks it before images are switched on (DATA-Q3). A block list stops an address, not a person.
- **Decisions:** the owner decided on three strikes, what a blocked account cannot do, the appeal, and that an address stays on the list for good. The agents propose one exception to the three strikes for confirmed sexual images of minors, that strikes of a deleted account count for 1 year (DATA-Q5), and that the mark for mature content only informs (PERM-Q15).

## 2026-12-28: Weapons in rolls, scenes, a coterie page, snippets and images

- **Goal:** more wishes of the owner, after a look at what other platforms offer.
- **What the agent did:** gave weapons a damage number that shows in the result of a roll, with twelve cases. Specified modifiers for a scene, one page for the group's equipment and notes with a full history, and snippets that the Storyteller shows to chosen players. Then the owner wanted to share a marked part of a note, also with images, and a way to report images. So the specification now says which images are stored and how, and what happens to a report.
- **Instructions that mattered:** "we need to take into account that weapon in use in the roll", "keeping info of who did what change", and "some of the homebrew rules affect modifiers for specific scenes of play".
- **What went wrong:** the total damage of a weapon would have told players a hidden difficulty by a simple subtraction. So they see only the weapon's number then (K5, K6). The rule for damage comes from a free summary, not from the rulebook, and the owner still has to check it (DICE-Q11). The specification had promised never to store pictures, so that promise changed (DATA-60). A second agent found nine points, such as a history that a player could have wiped by saving 50 times. All are fixed. A review of the part about images found seven more: a report would have had nothing to decide on once the Storyteller deleted the text, and photos of 10 MB do not fit through the host. These are fixed too, and that last round of fixes was not reviewed again.
- **Decisions:** the owner asked for all of it. The agents read "need" as a must for weapons, put the rest under "if time allows", let reports go to the person who runs the site and not to the Storyteller, and propose the details until the owner merges them.

## 2026-12-28: Added four more features to the specification

- **Goal:** the owner asked which other features would help, and agreed to four proposals.
- **What the agent did:** specified a Rouse check button and XP for several characters as part of what must be ready, and saved rolls and sessions with a recap for when time allows. Then it read pages about D&D Beyond, Demiplane and the V5 system for Foundry, and put three ideas from them under "later" in the framing.
- **Instructions that mattered:** "take insperation from other ttrpg platforms like dnd beyond".
- **What went wrong:** the specification had a Rouse check only inside Heal, so using a power would have meant the dice tray and a change of Hunger by hand. No review had noticed that. The pages about other platforms were read as summaries, not tried out. A second agent found eight points in the new text. The worst: the end time of a session could have told other players about a hidden Rouse check. All are fixed, and the fixes were not reviewed again.
- **Decisions:** the owner agreed to the four features and when each is built. The agents propose the details until the owner merges them, also that a Rouse check is off at Hunger 5 (CH18) and that Blood Potency can give it a second die (CH19).

## 2026-12-28: Added linked story notes and tutorials to the specification

- **Goal:** two new wishes of the owner, written down exactly enough to build and test them later.
- **What the agent did:** changed the framing first, then the specification and the design texts. Story notes are the Storyteller's private notes about characters, places and events, linked as a graph. The notes on a character's sheet are part of it, so there is no second text to keep. The two tutorials have their own file, `docs/spec/tutorials.md`.
- **Instructions that mattered:** "link his notes about characters and places and other occurrences as a knowledge graph", and tutorials "for story teller and player, but not at character creation". They "should appear only once, and can be called back if needed via a button opening a menu for the sub sections".
- **What went wrong:** the first draft only offered a tutorial and put both features among the things that must be ready. The owner's next messages changed both. A second agent, which had written nothing, reviewed the text and found nine points. One rule would have stopped the Storyteller from writing a note about a character, and another let both features wait for the real session, after which nothing new may be built. All nine are fixed, and the fixes were not reviewed again. There are no mockups for the new screens yet.
- **Decisions:** the owner asked for both features, chose how tutorials appear and come back, and decided that both are built only if time allows. The agents propose the rest until the owner merges it: story notes come before the tutorials, they can never be shared and stay apart from the map, and the player tutorial waits for the first approved character.

## 2026-12-27: Set up the empty app and its gates

- **Goal:** an app that starts, and checks that stop a bad change, before the first feature.
- **What the agent did:** set up Next.js with one page, a local Postgres for tests, browser tests and two jobs on GitHub. Then it broke each gate on purpose: a wrong type, a careless comparison, an invented key in a file and in a commit, a table without its database file, a database file older than the one before, too little contrast, two main headings, and 338 KB of code. Each one was stopped, and each was taken back.
- **Instructions that mattered:** no feature before the owner says that building starts. A gate counts only after it was seen to fail.
- **What went wrong:** a second agent, which had not written it, reviewed the work and found gates that only seemed to work. The comparison of schema and database files caught the first table and then nothing more, because drizzle-kit reports success after an error. A late database file could slip in before one that was merged. Tests outside one folder were skipped in silence, and a mistyped page address passed as the "not found" page. All of these are fixed and were tried again. Earlier, the formatter rewrote the tables in `CLAUDE.md`, so it now leaves texts alone, and `next dev` wrote its own rules for agents into the repository, which is switched off.
- **Still open:** GitHub does not yet stop a merge when a check fails (DoD-23). The owner has to make the two jobs required for `main`.
- **Decisions:** the agents left out what has no use yet: Better Auth, Zod, `@vercel/functions`, the look and the fonts, a command for a local database beside the tests, and the first table. They come with the turn that needs them. Everything here is the agents' proposal until the owner merges it.

## 2026-12-27: Tabs for the Storyteller on phones

- **Goal:** Give the Storyteller the same short pages on phones as the players.
- **What the agent did:** Measured every Storyteller page at 360 wide. Two were long: the sheet on the dashboard and the chronicle page. On phones, the sheet now has the five tabs of the character sheet and its story facts fold. The chronicle page has the tabs Waiting, Players, Rules and More. Links that speak of a rule now open the rules. Wider screens look the same.
- **Instructions that mattered:** "It would be good to answer the same needs for the Storyteller as well."
- **What went wrong:** On a phone, the trackers on the dashboard first started below the screen, because the name of the sheet stood there twice. A review found that moving a style made the areas under More show in every tab, that the offline message covered the tabs, and that a failed tracker was not told while another tab was open. All three are fixed. Real phones and screen readers are still not checked.
- **Decisions:** The owner asked for the same on the Storyteller's side. The agent chose which pages get tabs, what stands in each, and that the chronicle page always opens at what waits.

## 2026-12-27: Fixed the findings of a design review

- **Goal:** find weak spots in the approved mockups before anything is built from them.
- **What the agent did:** a fresh agent reviewed the mockups with criteria from the taste skill and measured them in a browser. Another agent fixed all twelve findings, in the mockups and in the design texts. On a phone, the Roll button of the roll panel now stays in view, and a result from the dice tray scrolls into view. Links at the top of the sheet are large enough to tap, headings go down one level at a time, and the tab key on the login page follows what is seen.
- **Instructions that mattered:** fix without asking only what keeps the approved design. Three findings change it, so they went to the owner with pictures of both versions. The owner chose the proposed version of all three: on phones, the story facts of the sheet fold, and players and homebrew entries become short rows. The owner also wanted large text to scroll down instead of sideways, by breaking lines or folding. The owner did not like the long sheet that came out of it, and chose tabs for its parts on every phone.
- **What went wrong:** the taste skill is written for marketing pages, so some of its criteria did not fit a tool for playing. The first version of the scrolling did nothing when a state was opened by its address, because the browser jumped back afterwards. A third agent reviewed the fixes and found that the new bar could cover part of a focused button, and that a card on the dashboard opened the wrong sheet on a phone. Both are fixed. The short rows first broke when text was enlarged to 200 percent, which another review found. That led to a check of every page at that size. Many parts were too wide or cut off, so on a phone with large text, everything now goes below each other. The first check missed text cut off inside a tab, which only a look at the pictures showed. A review of that work found that the offline message covered most of the screen, and that sizes between 100 and 200 percent had not been tried. Both are fixed. A review of the tabs found that they covered focused controls, and that Undo lost the focus when its dot was behind another tab. Both are fixed. Real phones and screen readers are still not checked.
- **Decisions:** the owner asked for the review. The owner decided the three changes on phones and the tabs. The other fixes are the agents' proposal until the owner merges them. On wide screens, the way to the dice tray moved below the login form, so that one order fits every width.

## 2026-12-27: Chose tools, skills and MCP servers

- **Goal:** settle what the app is built with, and which extra help the agents get, before the first line of code.
- **What the agent did:** two sub-agents worked at the same time. One chose language, framework and test tools, and built a throwaway app outside the repository to see that the versions work together. The other judged six MCP servers and several existing skills, and wrote four project skills. A third one tried the skill for writing tests on 17 dice cases.
- **Instructions that mattered:** connect only what this project uses. Write a skill only for a procedure that comes back and where a skipped step hurts.
- **What went wrong:** Better Auth's defaults do not fit the specification. For example, it refuses usernames in Arabic script. The decision lists seven settings that need a test. The trial showed that the skill did not say what to do with a half-described interface, and that the specification used two names for the same result and for the same line in the log. The other three skills are untested, because there is no code to try them on.
- **Decisions:** the agents advised against MCP servers. The owner chose to add all six, so each got as few rights as it allows: only reading for GitHub and Neon, no SQL on the online database, and a question before every call to Vercel. The owner also named seven skills and methods to look at, and the decision compares them with similar ones. The owner then wanted the chosen skills installed before they are needed. Four are copied into the repository after reading them in full, because a cloud session did not load skills that the settings only point to. The other choices are the agents' proposals until the owner merges them. Some pages about servers and other skills were read only as summaries, and the decision says which.

## 2026-12-27: Wrote the rules for agents, and tested them

- **Goal:** one short file that every coding agent reads first, so that it finds the right specification and does not repeat known mistakes.
- **What the agent did:** one sub-agent wrote `CLAUDE.md` from the approved files. A second one, which knew nothing of the project, had to say how it would start eight tasks with only that file as a guide. The lead agent applied what the test showed.
- **Instructions that mattered:** keep a line only if an agent would make a mistake without it. Point to the specification and never copy it.
- **What went wrong:** the first version said that building comes next, although the phase for skills and MCP servers comes before it. It would also have stopped an agent at every dice roll without an exact case, even when the rules settle it. The test noticed that nothing says which language, framework and test tools to use. The writer found three contradictions between approved files, such as whether a lost roll from the dice tray can be looked up again.
- **Decisions:** the owner merged the specification, which also accepts the recommended answers in it. The wording of the rules for agents is the agents' proposal until the owner merges it.

## 2026-12-27: Wrote the specification

- **Goal:** rules exact enough that one agent can write tests from them and another can build, without guessing.
- **What the agent did:** three sub-agents wrote at the same time, each with its own files: dice, characters, and permissions with stored data and architecture. The lead agent settled where they disagreed and wrote `docs/spec.md`, which joins them to the definition of done. A fourth sub-agent, which had written nothing, reviewed all of it and recomputed cases with its own script. The lead agent applied the findings.
- **Instructions that mattered:** each homebrew dice rule can be switched off by itself, so the dice cases cover the mixes too. An unclear rule becomes a question for the owner, not a silent choice.
- **What went wrong:** the parts were written apart and contradicted each other. One let a player take back an approved character and another refused it. The review then found 32 points, among them seven rules that could not be built as written, such as Storyteller notes that nobody could read after a character left. It also found that the roll log would have shown other players how a character's Humanity changed.
- **Decisions:** the owner answered the questions that change the game, and most answers changed the text. A crit below the difficulty is now a minor success that the Storyteller judges, a fifth homebrew rule ignores full Health and Willpower trackers, which cost 2 dice in default V5, and the Storyteller can roll for a player who is away. The owner also chose Vercel, Neon and Brevo, and no paid domain. Supabase was considered because the account exists, but Neon can restore an earlier state and does not pause after a quiet week. The owner's pages from the rulebook settled which Disciplines a Caitiff can start with, and showed a clan flaw that the character rules had missed. The remaining open questions have a recommended answer that counts until then. The lists of names come from the owner's own earlier material. The framing changed in small places: the number of dice cases, one exception for hidden difficulties, and the wording of three lines.

## 2026-12-27: Designed every screen before writing code

- **Goal:** design files that the owner can approve, and that the building phase is given.
- **What the agent did:** one sub-agent settled the look and the shared parts. Three more then designed the dice, character and chronicle screens at the same time, each with its own files. A fifth, which had designed nothing, reviewed everything. Three fixed what it found.
- **Instructions that mattered:** keep the owner's own dice drawings. Buying dots with XP happens on the normal sheet, with a button beside each trait, and not on a separate price list. Players spend XP without approval, and the Storyteller gets a notice. Each roll result has its own colour and icon, and a bestial failure is the clearest of all. A chronicle can leave difficulties to the table, and can switch single homebrew dice rules off. Homebrew merits can have several numbers of dots, also with gaps such as only 2 and 4, and several merits can count on one roll. The sheet starts with who the character is and ends with weapons, equipment and other texts. A specialty stands beside its skill, so the roll and the XP left moved to a bar at the bottom to give the sheet its full width.
- **What went wrong:** the designers worked apart, so the same example character had different traits on different screens. The review also found steps without a screen, actions that could not be undone and did not ask first, and a long way to a roll on a phone. The look designer had added a mark to the hunger dice, which was taken out again.
- **Decisions:** the owner chose the dice. The other design choices are the agents' proposals until the owner approves them. Open questions are listed in the design files.

## 2026-12-27: Described the project before building it

- **Goal:** follow the course's path from the first commit, and agree on what the app is for before designing it.
- **What the agent did:** one sub-agent wrote `docs/framing.md` from the approved proposal and the owner's earlier decisions. A second one, which had not written it, reviewed it. The lead agent applied the findings.
- **Instructions that mattered:** go through the phases in order, directed through sub-agents that each work on their own part.
- **What went wrong:** the first draft treated silence as approval, did not require the app to be online, and used ids that clash with the dice cases. The review found all three.
- **Decisions:** XP that was awarded is the player's to spend, without approval, and the Storyteller gets a notice to acknowledge. The owner chose a new repository and the use of sub-agents. The scope, the checks and the recommended answers are the agents' proposals until the owner approves the document.
