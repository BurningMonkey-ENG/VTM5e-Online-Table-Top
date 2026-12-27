# Devlog

The newest entry comes first.

## 2026-12-27: Fixed the findings of a design review

- **Goal:** find weak spots in the approved mockups before anything is built from them.
- **What the agent did:** a fresh agent reviewed the mockups with criteria from the taste skill and measured them in a browser. Another agent fixed all twelve findings, in the mockups and in the design texts. On a phone, the Roll button of the roll panel now stays in view, and a result from the dice tray scrolls into view. Links at the top of the sheet are large enough to tap, headings go down one level at a time, and the tab key on the login page follows what is seen.
- **Instructions that mattered:** fix without asking only what keeps the approved design. Three findings change it, so they went to the owner with pictures of both versions. The owner chose the proposed version of all three: on phones, the story facts of the sheet fold, and players and homebrew entries become short rows. The owner also wanted large text to scroll down instead of sideways, by breaking lines or folding.
- **What went wrong:** the taste skill is written for marketing pages, so some of its criteria did not fit a tool for playing. The first version of the scrolling did nothing when a state was opened by its address, because the browser jumped back afterwards. A third agent reviewed the fixes and found that the new bar could cover part of a focused button, and that a card on the dashboard opened the wrong sheet on a phone. Both are fixed. The short rows first broke when text was enlarged to 200 percent, which another review found. That led to a check of every page at that size. Many parts were too wide or cut off, so on a phone with large text, everything now goes below each other. The first check missed text cut off inside a tab, which only a look at the pictures showed. A review of that work found that the offline message covered most of the screen, and that sizes between 100 and 200 percent had not been tried. Both are fixed. Real phones and screen readers are still not checked.
- **Decisions:** the owner asked for the review. The owner decided the three changes on phones. The other fixes are the agents' proposal until the owner merges them. On wide screens, the way to the dice tray moved below the login form, so that one order fits every width.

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
