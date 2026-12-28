# Tutorials

Two short tutorials show how to use the app: one for players, one for Storytellers. Serves DoD-26. Who may open them is in [permissions.md](permissions.md) (PERM-A17, PERM-A18). The screens are in [design/chronicle.md](../design/chronicle.md), section 9.

Text after "[Open: ...]" is the recommended answer. It counts until the owner decides otherwise.

## 1. When a tutorial appears

- **TUT-1.** Each tutorial appears by itself once for each account, on every device together. It counts as shown as soon as it is on the screen, also if it is closed at once or the page is reloaded.
- **TUT-2.** The player tutorial appears when a player first opens the page of a chronicle, or a sheet in it, where their character is approved. [Open: TUT-Q1]
- **TUT-3.** The Storyteller tutorial appears when a user first opens the page of a chronicle they run.
- **TUT-4.** No tutorial appears while a character is created, and none explains the creation steps. The creation pages do not have the button of TUT-10 either. The help inside the steps is not a tutorial and stays as designed.
- **TUT-5.** A tutorial appears only when a page opens, never in the middle of something. It does not appear in an archived chronicle, offline, or on a page that opened with an error. Then it waits for the next page that fits.
- **TUT-6.** If two tabs open at the same moment, it appears in one. If the server cannot store that it was shown, it does not appear, and nothing else on the page fails.
- **TUT-7.** One account can get both, each at its own time.

## 2. Calling it back

- **TUT-10.** A button "Tutorial" stands on every page for logged-in users, except the creation pages. On phones it is in the side menu.
- **TUT-11.** The button opens a menu with the sections of both tutorials, under the headings "For players" and "For Storytellers". On a page of a chronicle, the group for one's role there comes first. Elsewhere players come first.
- **TUT-12.** Picking a section opens the tutorial at that section. This works at any time, any number of times, also before the tutorial appeared by itself. Opening a section this way counts as shown, so the same tutorial does not appear by itself afterwards.

## 3. What it looks like

- **TUT-20.** A tutorial is a dialog that shows one section at a time: a heading, at most 60 words, and one picture or example where it helps. It says its place, such as "2 of 6".
- **TUT-21.** "Back", "Next" and "Close" are always there. The first section has no "Back". The last one has "Done" in place of "Next". Escape closes it too. After closing, the focus is where it was.
- **TUT-22.** The first time, the dialog says that the button "Tutorial" brings it back.
- **TUT-23.** A tutorial changes nothing: no sheet, no roll, no rule. Its examples are invented and marked as examples. It never shows the user's own data, so it cannot give away anything.
- **TUT-24.** It follows ARCH-70 to ARCH-78 like every page. Pictures have a text that says the same.
- **TUT-25.** The app stores only that a tutorial was shown (DATA-49). It does not store or log which sections someone read.

## 4. The sections

| Id | For players | Says |
| --- | --- | --- |
| TUT-30 | Your sheet | Where trackers, traits and powers are, and what one can change oneself |
| TUT-31 | Rolling | Pick traits, add dice, roll. Everyone in the chronicle sees it, but only the Storyteller sees Rouse checks and Remorse rolls |
| TUT-32 | Reading a result | Net score, crits, hunger dice. A link to the rules of this chronicle or, outside one, to the dice rules |
| TUT-33 | After the roll | Bonus dice, and a reroll with Willpower and what it costs |
| TUT-34 | Spending XP | Where prices show, that a dot counts at once, and that the Storyteller is told and can undo it |
| TUT-35 | Notes | Three choices of readers, and that a new note is only for oneself |

| Id | For Storytellers | Says |
| --- | --- | --- |
| TUT-40 | Inviting players | The invite link, how long it works, how to replace it |
| TUT-41 | Approving characters | What waits, approving, sending back with a reason |
| TUT-42 | Rules and difficulty | Homebrew or default dice, single rules, three ways to handle difficulty |
| TUT-43 | Running a session | Dashboard, two sheets, live log, setting a difficulty |
| TUT-44 | XP and homebrew | Awarding, undoing, notices, adding an entry |
| TUT-45 | Story notes and map | Notes and links are only for the Storyteller. The map is for all, except what is hidden |

- **TUT-50.** The texts are our own words, without book text (DATA-94). They explain the app, not the game. Where dice rules differ between chronicles, a section says that they do and gives no numbers.
- **TUT-51.** A change to a feature changes its section in the same pull request. If a feature is cut, its section goes, or the part of the section about it.

## 5. Open questions

| Id | Question | Counts until decided | Depends on it |
| --- | --- | --- | --- |
| TUT-Q1 | When does the player tutorial appear? | Once the first character is approved, because rolls for the log and XP work only then | TUT-2 |
