# Devlog

The newest entry comes first.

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
