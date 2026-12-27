# Character screens

Mockups are in `mockups/`. The bar under the header switches states. Problem states show only the part that changes. Parts and wording come from [look.md](look.md). Eleanor is an approved example, Ines a draft with 20 XP from earlier play.

All screens serve DoD-18 to DoD-20.

**Everywhere.** Loading shows grey shapes, and after 10 seconds Try again. Offline can be read, not changed. A failed save keeps what was typed, at the place it failed. A refusal says what the server kept and why. A change made elsewhere never overwrites silently.

## Characters (`characters.html`)

Serves DoD-7, DoD-10.

- **User flow:** open a character, or create one. Approved and waiting open the sheet, a draft opens creation.
  - Goes wrong: no characters, list not loaded, sent back, turned into a draft after leaving a chronicle.
- **Order of importance:** name, clan and chronicle, status. Approved first, then waiting, then drafts.
- **Interaction:** the whole row is a link. Create a character stands at the top.
- **Feedback:** a sent-back draft says so in its row. A notice explains why a character became a draft.

## Creation (`create.html`)

Serves DoD-6, DoD-7, DoD-13.

- **User flow:** origin, attributes, skills, Disciplines, merits, story, check and send. Steps open in any order, but dots in skills need a build first. After sending, the character waits and can still be changed or taken back.
  - Sent back: the Storyteller's message comes first, then the steps. Nothing on the sheet was changed.
  - Refused: a dot goes back to the last saved value. A failed send leaves the draft whole and links to what is missing.
  - Changed on another device: only fields that differ are shown, side by side, to choose from.
- **Order of importance:** the step, the rule for its dots, dots placed and XP left, the traits, Next.
- **Interaction:** limits are explained above the dots. Dots nobody can pay for are dashed. A half dot is paid with XP. The count stays in view: at the top on phones, beside the step on wide screens. Each dots step has a Clear button, which asks first.
- **Feedback:** "Saved" with the time after every change. Each step says what is left. Empty dots, powers and story do not stop sending. Before sending, the page says what the Storyteller will see, with the XP from earlier play.

## Sheet in play (`sheet.html`)

Serves DoD-3, DoD-7.

- **User flow:** change a tracker, or pick an attribute and one other trait, then roll. A merit or background can be rolled alone.
  - Not approved yet: practice rolls only, and the page says why.
  - Archived chronicle: read only.
  - Player and Storyteller change the same tracker: the first one counts. The other person sees the new value and who set it.
- **Order of importance:** trackers (Hunger, Health, Willpower, Humanity), roll, attributes, skills, Disciplines, merits, flaws, Blood Potency, story.
- **Interaction:** tap boxes for Health, Willpower and Hunger. Humanity and stains change in a dialog. Dots do not react after approval. A line above them says they change with XP or by the Storyteller. Play, Spend XP and Notes are tabs.
- **Place of the roll panel:** from 1280, the right column, 26rem wide, which stays in view. Below that, a bar at the bottom shows the pool and the Roll button. The panel opens from it over the page. What the panel holds is in `mockups/roll-from-sheet.html`.
- **Feedback:** "Saved" beside the tracker. The bar counts dice and hunger dice at once. Healing shows the Rouse die, the new Hunger and what healed. A disabled button has its reason beside it.

## XP (`xp.html`)

Serves DoD-8.

- **User flow:** see XP left, tap a price, confirm. The dot is on the sheet at once. If the chronicle asks for approval, the XP is held and the player can take it back. The Storyteller accepts, declines, awards or undoes.
  - No answer: the app checks whether the dot was bought, so nobody pays twice.
  - Refused: too little XP, or the dot changed meanwhile. Nothing is paid.
  - Undo refused: something was bought on top, or the award is spent.
- **Order of importance:** XP left, waiting request, traits with prices, log.
- **Interaction:** each button is the price of the next dot. A price too high is dashed and says how much is missing. A filter hides those. Groups start closed on phones. The dialog shows the price and what is left. Undo buttons show only for the Storyteller, and ask first.
- **Feedback:** the message names the dot, the price and the XP left. The log keeps every line with who, when, change and balance. Undone lines stay.

## Notes (`notes.html`)

Serves DoD-11.

- **User flow:** write a title and text, choose who can read it, save.
  - No chronicle: only "Only me" can be chosen, and the page says why.
  - Failed: not saved also means not shared.
  - Two versions: keep one, or both.
- **Order of importance:** title, date, who can read it. In the form: text, readers, Save.
- **Interaction, against sharing by accident:**
  1. Every new note starts at "Only me". The last choice is never remembered.
  2. Each choice names the readers.
  3. The Save button says who gets it: "Save and share with 3 others".
  4. Sharing with more people asks again, with their names.
  5. Notes do not save while typing, so nobody reads half a sentence.
- **Feedback:** each note carries its readers in words. Stop sharing warns that people may have read it already.
