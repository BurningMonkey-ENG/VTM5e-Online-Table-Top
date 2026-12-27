# Devlog

The newest entry comes first.

## 2026-12-27: Set up the empty app and its gates

- **Goal:** an app that starts, and checks that stop a bad change, before the first feature.
- **What the agent did:** set up Next.js with one page, a local Postgres for tests, browser tests and two jobs on GitHub. Then it broke each gate on purpose: a wrong type, a careless comparison, an invented key in a file and in a commit, a table without its database file, a database file older than the one before, too little contrast, two main headings, and 338 KB of code. Each one was stopped, and each was taken back.
- **Instructions that mattered:** no feature before the owner says that building starts. A gate counts only after it was seen to fail.
- **What went wrong:** a second agent, which had not written it, reviewed the work and found gates that only seemed to work. The comparison of schema and database files caught the first table and then nothing more, because drizzle-kit reports success after an error. A late database file could slip in before one that was merged. Tests outside one folder were skipped in silence, and a mistyped page address passed as the "not found" page. All of these are fixed and were tried again. Earlier, the formatter rewrote the tables in `CLAUDE.md`, so it now leaves texts alone, and `next dev` wrote its own rules for agents into the repository, which is switched off.
- **Still open:** GitHub does not yet stop a merge when a check fails (DoD-23). The owner has to make the two jobs required for `main`.
- **Decisions:** the agents left out what has no use yet: Better Auth, Zod, `@vercel/functions`, the look and the fonts, a command for a local database beside the tests, and the first table. They come with the turn that needs them. Everything here is the agents' proposal until the owner merges it.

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
