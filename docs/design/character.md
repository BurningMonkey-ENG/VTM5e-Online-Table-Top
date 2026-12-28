# Character screens

Mockups are in `mockups/`. The bar under the header switches states. Problem states show only the part that changes. Parts and wording come from [look.md](look.md). Eleanor is an approved example, Ines a draft with 20 XP from earlier play.

All screens serve DoD-18 to DoD-20.

**Everywhere.** Loading shows grey shapes, and after 10 seconds Try again. Offline can be read, not changed. A failed save keeps what was typed, at the place it failed. A refusal says what the server kept and why. A change made elsewhere never overwrites silently. A button that is off keeps its focus and links to its reason.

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
- **Interaction:** limits are explained above the dots. Dots nobody can pay for are dashed. Dots paid with XP say so under the name. The count stays in view: at the top on phones, beside the step on wide screens. Each dots step has a Clear button, which asks first.
- **Feedback:** "Saved" with the time after every change. Each step says what is left. Empty dots, powers and story do not stop sending. Weapons, equipment, appearance and history are optional in the story step. Before sending, the page says what the Storyteller will see, with the XP from earlier play.

## Sheet in play (`sheet.html`)

Serves DoD-3, DoD-7.

- **User flow:** change a tracker, or pick an attribute and one other trait, then "Check and roll". A merit or background can be rolled alone.
  - Not approved yet: practice rolls only, and the page says why.
  - Archived chronicle: read only.
  - Empty or unfinished: an empty part says "None yet" and where dots come from. A Discipline without its power, or an empty story field, is named with a button to fill it.
  - Player and Storyteller change the same tracker: the first one counts. The other person sees the new value and who set it.
- **Order of importance**, the same in Play, Spend XP, the Storyteller's edit and the copy:
  1. Name, status and chronicle. Directly below, who the character is: clan, generation and age, predator type, concept, sire, ambition, desire. It is a short block, 3 columns wide or 2 on phones, with a small edit link. On phones it is folded: clan, generation, age and concept stay in view, and a tap on "Story" opens all of it. It starts open when a field is empty, and in the Storyteller's edit. From 768 it is always open. Then the tabs.
  2. Trackers (Hunger, Health, Willpower, Humanity), attributes, skills, Disciplines, merits and backgrounds, flaws, Blood Potency. The roll stays in view.
  3. Separate areas at the bottom, described below.
- **Interaction:** tap boxes for Health, Willpower and Hunger. Each box says what a tap does, such as "Set Hunger to 3". Humanity and stains change in a dialog. "Rouse check" stands beside Hunger. Healing, a Rouse check, resetting Willpower after a day's sleep, Remorse and accepting the loss of Humanity ask first, and name the result. Dots do not react after approval. A line above them says they change with XP or by the Storyteller. Play, Spend XP and Notes are tabs. Play and Spend XP show the same sheet.
- **Specialties:** beside the name of their skill, in smaller text, in every list of skills. Where the row has no room, the whole specialty moves below the name.
- **Place of the roll panel:** a bar at the bottom, always in view, shows the pool and "Check and roll" at every width, so the sheet keeps its full width. A trait and its number never part at the end of a line. The panel opens from it: beside the sheet from 1280, over the page below that. What the panel holds is in `mockups/roll-from-sheet.html`.
- **Feedback:** "Saved" and Undo beside the tracker. The bar counts dice and hunger dice at once. Healing shows the Rouse die, the new Hunger and what healed. A Rouse check shows its die, or both, and the new Hunger. A disabled button has its reason beside it.

### Tabs on phones

Below 768, at every text size, the full sheet shows one part at a time. The tabs stand above the parts and stay in view while a part scrolls. While offline they scroll away, because the offline message stays in view. With large text they take more than one row and scroll away.

| Tab | Holds |
| --- | --- |
| Trackers | Hunger, Health, Willpower, Humanity |
| Attributes | Attributes |
| Skills | Skills and specialties |
| Powers | Disciplines, merits and backgrounds, flaws, Blood Potency |
| More | The areas at the bottom, the XP log, XP from earlier play |

- **Where:** Play, Spend XP, the Storyteller's edit, the copy, and the sheets on the dashboard. A tab without content is left out. In Spend XP, the trackers are one line above the tabs.
- **Rolling:** picks stay when the tab changes, and the bar at the bottom names them. So a player picks an attribute, changes to Skills and picks the skill.
- **Links and problems:** a link to something in another part opens that part. A message about a change that was not saved stands above the tabs, unless its part is open.
- **Memory:** Play, Spend XP and the dashboard open at the same part, until the browser tab is closed.
- **Keyboard:** the arrow keys, Home and End change the tab.
- The states of the mockup that show only a problem have too few parts for tabs.

### The areas at the bottom

They stand in two columns from 768, and in one on phones. Each has its own heading and its own Add or Edit button.

| Area | Holds | When empty |
| --- | --- | --- |
| Weapons | Name, damage from 0 to 10 or empty, superficial, aggravated or not said, note | "No weapons yet." |
| Equipment | Name, how many, note | "No equipment yet." |
| Convictions and touchstones | Pairs. The touchstone can come later | "No convictions yet." |
| Appearance and history | Two free texts | "Nothing written yet." |

- **Who changes them:** the player and the Storyteller, also after approval, because they are not dots. They cost no XP. Concept, sire, ambition and desire work the same way.
- **Damage:** the player enters the number. A roll with this weapon shows it in the result. It adds no dice and marks nothing on any sheet.
- **Interaction:** Add and Edit open the same short form. Remove stands in that form and asks first, with the name.
- **Not saved:** the message stands in the area, and the text is kept in its fields, with Try again (`#failed`).
- **Read only:** in Spend XP, in the copy, offline and in an archived chronicle, the areas show without buttons.

### The Storyteller's edit and the copy

- **Edit sheet** (`#storyteller-edit`): after approval, the Storyteller changes dots, origin, story and the areas at the bottom. It costs no XP, and creation limits do not apply. A dot is saved at once, a text with Save. Both have Undo.
  - Refused: the player took the character back. The dot returns to its last saved value.
  - Changed meanwhile: two texts stand side by side to choose from. For a dot, the first change counts.
- **Copy** (`#copy`): when a player leaves, the Storyteller keeps a read-only copy, with its date and the player's name.

## XP (`xp.html`)

Serves DoD-8.

- **The same sheet:** Spend XP is a mode of the sheet, not a list of its own. Page head, order, columns and dots are those of play mode. Only this differs:
  - The trackers take one line. They, the block under the name and the areas at the bottom are changed in Play.
  - Each trait has one button for its next dot.
  - The bar at the bottom shows the XP left in place of the roll.
  - From 768, all groups are open. On phones they stand behind the tabs. Changing between Play and Spend XP keeps the reader at the same group.
- **User flow:** find the trait, tap its button, answer one short question. The dot is bought at once, and the XP is the player's to spend. The Storyteller gets a notice that says who bought what, for how much, and presses "Got it". It asks for no decision, and the dot counts from the start. The Storyteller awards XP, and can undo a purchase or an award.
  - No answer: the app checks whether the purchase, award or undo arrived, so nothing counts twice. The trait's button says "Checking".
  - Refused: too little XP, or the dot changed meanwhile. No XP is spent.
  - Undo refused: something was bought on top, or the award is spent.
  - Empty: 0 XP still shows the prices, and an empty log says what comes there.
  - Unfinished: a paid Discipline dot without a power links to the sheet. An award without a reason is not sent.
- **Order of importance:** XP left, traits with their buttons, log.
- **The button:** only the price of the next dot, such as "9 XP". Screen readers hear "Buy Stealth 4 for 12 XP". It stands on the same line as the dots, so a row is as high as during play. A tap counts in the whole height of the row, 44px.

| The next dot | Dots | In the button's place |
| --- | --- | --- |
| Can be paid | Empty | The button |
| Too expensive | Empty | Dashed button. Screen readers also hear "5 XP too few" |
| At the maximum | As they are | "Full" |

- **Something new:** a button at the end of its own group adds a specialty, Discipline, ritual, merit or background. The dialog asks which one and shows the price. Flaws have no button. A homebrew entry offers only the numbers of dots that the Storyteller ticked, and dots above the highest are dashed. The button shows the full price of the step: an entry with only 2 and 4 dots costs 6 XP to take, and 6 XP more to raise.
- **XP left:** always in view. It stands in a bar at the bottom, at every width.
- **Log:** below the areas at the bottom, with a link beside the XP left. It keeps every line with who bought, awarded or undid it, when, change and balance. Undone lines stay. Undo buttons show only for the Storyteller, and ask first.
- **Feedback:** the question guards against a mistaken tap: "Awareness 3 for 9 XP? You will have 6 left." The message names the dot, the price and the XP left, and says who can undo it.

## Notes (`notes.html`)

Serves DoD-11.

- **User flow:** write a title and text, choose who can read it, save.
  - No chronicle: only "Only me" can be chosen, and the page says why.
  - Failed: not saved also means not shared.
  - Two versions: keep one, or both.
- **An open note:** "Back to notes" and "Previous" and "Next" stand above it, with its place, such as "2 of 3". The order is that of the list. At the first and last note, that button is dashed. While a note is being edited, only Save and Cancel leave it.
- **Reading someone's note** (`#reading`): the same buttons, for the notes that this reader may open. Then title, writer, date, who can read it, text. If sharing stopped, the page says "No longer shared".
- **Order of importance:** the sheet's head, then title, date, who can read it. In the form: text, readers, Save.
- **Interaction, against sharing by accident:**
  1. Every new note starts at "Only me". The last choice is never remembered.
  2. Each choice names the readers.
  3. The Save button says who gets it: "Save and share with 6 others".
  4. Sharing with more people asks again, with their names.
  5. Notes do not save while typing, so nobody reads half a sentence.
- **Feedback:** each note carries its readers in words. "Change sharing" opens the same three choices as a new note, and says that people may have read it already.
