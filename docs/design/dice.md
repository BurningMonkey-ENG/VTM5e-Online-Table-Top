# Dice screens

Parts and colours come from `look.md`. Mockups: `mockups/dice-tray.html`, `roll-from-sheet.html`, `roll-log.html` and `dice-rules.html`. The state switch above each page is not part of the app.

## Every result

- **Order:** the word, the net score, flags, margin. Then counts, the sum in words, dice, and what the player can do next.
- Successes include crits. Skulls get brackets only after a skull was rerolled, as in "0 [2] skulls".
- Success is white, a clean crit gold, a messy crit gold framed in red, a failure dark red, and bestial bright red with a skull and a white frame. `look.md` has the table. Dice carry a tag: Bonus or Reroll.
- 8 dice in a row, 5 on phones. Hunger dice first, bonus dice last. After 10 dice the page grows. Dice never scroll in a box.
- Flags only inform.

## 1. Dice tray

Serves DoD-2, DoD-18, DoD-19.

**User flow**

1. A visitor opens the tray without an account.
2. They choose the rules, dice, Hunger, modifier and difficulty, then roll.
3. In homebrew, they roll waiting bonus dice if they want. They may reroll with Willpower: nothing is marked.

- *Below 1 die:* one die is rolled, and a line says why.
- *Hunger above the pool:* every die is a hunger die, and a line says so.
- *Wrong number:* the error shows below it, and Roll waits.
- *Slow:* after 10 seconds a message says we still wait.
- *No answer:* the roll is lost and does not count. The app never rolls again by itself.
- *Refused:* nothing was rolled. Try again.
- *Offline:* the last result stays. Roll is disabled.

**Order of importance:** Roll button, result, dice numbers, rules, "Rolls are not saved".

**Interaction:** Numbers can be typed or stepped. The button counts the dice, as in "Roll 5 dice". Changing a number does not change the last result.

**Feedback:** Fields lock and dice tumble while rolling. Then the result scrolls into view if it is not there already, also on a phone and after bonus dice or a reroll. The focus stays on the button. A screen reader reads word, score and flags.

## 2. Roll from the sheet

Serves DoD-3, DoD-4, DoD-18, DoD-19. For approved sheets.

**User flow**

1. The player picks traits on the sheet and presses "Check and roll". The roll panel opens beside the sheet, or in its place on phones.
2. They tick the specialty and every merit, background and flaw that applies, as many as fit. Their dice add up. Nothing starts ticked, except what counts for a scene (section 5). If a weapon is used, they pick it. The panel says "Adds 2 damage if the roll passes", and the result shows "Damage 4: 2 above the difficulty + 2 for the pistol". "Change the pool" goes back to the sheet.
3. They check the pool and roll.
4. They roll waiting bonus dice one at a time or all at once. New crits offer more.
5. "Reroll with Willpower" lets them pick 1 to 3 normal dice. They see the cost, then confirm or cancel.
6. "Roll log" opens the log. "New roll" clears the picks. The old roll closes when the next one is rolled.

- *Nothing picked:* the panel does not open. The sheet says why.
- *Not approved:* "Practice roll. Not in the log. Nothing is marked."
- *No undamaged Willpower:* the reroll is disabled, with the reason.
- *Fourth die:* cannot be picked until another is taken off.
- *A waiting 10 is picked:* a line warns that its bonus die goes too.
- *Slow:* the button stays busy. The roll was sent once.
- *No answer:* Roll is locked. "Check for the result" finds the same roll or says that it never arrived. Only then can the player roll. Bonus dice and Willpower work the same: every button waits, and nothing is paid twice.
- *Refused:* nothing rolled, nothing marked, picks kept. This also counts for bonus dice and Willpower.
- *Changed in another window:* the newest version of the roll shows.
- *Live connection lost:* rolling still works. The server uses the newest Hunger and difficulty.
- *Offline:* picks stay. Roll is disabled.

**Order of importance**

- Before: the picked traits, what applies, modifier, the pool with every part, difficulty, Roll.
- After: the result, bonus dice, Willpower, the pool, New roll, Roll log.

**Interaction:** A bar at the bottom of the panel keeps the difficulty and the Roll button in view, at every width. If Roll is off, the reason stands in the bar. The panel has no trait list. The sheet does the picking. A specialty shows only with its own skill.

**Feedback:** The count changes with each tick. After a reroll, the Willpower boxes change and "1 Willpower damage marked" shows. With a hidden difficulty, the player reads "Difficulty hidden", "Net score" and "Pass not shown". When the chronicle decides difficulties at the table, the panel says so before the roll. After it, "Net score" stands with "Compare it with the difficulty". Crits, and in homebrew dice failures at 0 and bestial below 0, show as always, because no difficulty changes them. In default V5, or with "Skulls subtract" off, bestial depends on failing, so a roll with a hunger 1 reads "Bestial if it fails".

## 3. Roll log

Serves DoD-3, DoD-4, DoD-18, DoD-19.

**User flow**

1. Players and Storyteller open the log from the chronicle menu or a result, newest first.
2. New rolls appear within 5 seconds. Bonus dice and rerolls change the same entry. It keeps its place and time.
3. The Storyteller sets a difficulty for a character's next roll, or on an entry, and may hide it.
4. The log names the dice rules in use, with a link to read them. Only the Storyteller changes them. A line in the log marks the change. Old rolls keep their rules.

- *Reading further down:* the page stays still. "1 new roll" offers to show it.
- *Empty:* says who rolls, and where.
- *Slow or failed:* grey shapes, then a message with Try again. No roll is lost.
- *Difficulty not saved:* the error shows in the form and says what players still see.
- *Live connection lost:* "Not live", with the time of the last update.
- *Offline:* the list stays, controls are disabled.

**Order of importance:** who and result, what made the pool and the difficulty, dice, then roller, time and rules. The Storyteller's controls come after the list, with a button to them on top on phones.

**Interaction:** Each entry has "Set difficulty" or "Change difficulty", for the Storyteller only. "Hide it from players" starts as the chronicle's rule says, and can change for each roll. The next roll can be set for every approved character. None of this shows when difficulties are decided at the table.

**Feedback:** New entries carry "New", changed ones "Changed". A hidden, failed roll reads "Failure 1" for the Storyteller. In default V5, a bestial result under a hidden difficulty shows only to the Storyteller, who reads "Only you see bestial". The player's browser never receives it.

## 4. Dice rules: `dice-rules.html`

Serves DoD-1, DoD-3.

- **User flow:** anyone opens the rules from the dice tray, the roll panel, the roll log or the chronicle. The Storyteller can switch each homebrew rule on or off for one chronicle, then saves.
- **The rules:** a new chronicle has all five on. With all five off, the dice are default V5.

| Rule | On | Off |
| --- | --- | --- |
| Skulls subtract | Each 1 takes 1 off the net score, also after a reroll. Below 0 is bestial | A 1 takes nothing off. A failed roll with a hunger 1 is bestial |
| 10s give bonus dice | Each 10 offers one more die of the same kind | No bonus dice |
| Willpower as often as you like | No limit for each roll | One reroll for each roll |
| Normal 10s keep a crit clean | Two normal 10s make it clean | Any hunger 10 in a crit makes it messy |
| Full trackers take no dice | Full Health or Willpower changes no roll | Full Health takes 2 dice from physical rolls, full Willpower 2 from social and mental ones |

- **Order of importance:** for players, what always counts, then the five rules, then results. For the Storyteller, the five ticks come first.
- **Interaction:** the text below a tick changes with it. Saving asks first. The change counts from the next roll, a line in the roll log marks it, and every roll keeps the rules it was made with.
- **Feedback:** players see "Off at this table" beside a rule that is off, with what counts in its place.
- **When it goes wrong:** not saved keeps the ticks, says which rules still count and offers Try again. Offline, the rules can be read but not changed.

## 5. Saved rolls, sessions and scenes: no mockup yet

Only if time allows. The rules are DICE-100 to DICE-117 and DICE-125 to DICE-131.

- **Saved rolls:** "Save this roll" stands in the roll panel and asks only for a name. On the sheet, "Saved rolls" stands in the bar at the bottom and opens a list of names, each with its traits in small text. A tap picks them and opens the panel. "Edit" in the list renames and deletes. An empty list says how to save one.
- **Sessions:** each session is a heading in the log with its name and date. "Start session" stands above the log for the Storyteller, and turns into "End session". Starting asks for a name, which may stay empty.
- **Recap:** below the heading of its session, folded after three lines. The Storyteller sees "Only you can read this" or "Players can read this". Players see nothing where a recap is not shared.
- **For this scene:** in the panel, these parts stand first among what applies, ticked, with "for this scene". On the sheet, one line above the bar at the bottom names them, such as "This scene: Heavy rain −1". On the dashboard, "Add for this scene" asks for characters, name, dice and rolls. "End the scene" stands beside it and asks first.
- **When it goes wrong:** not saved keeps the text and says so. Slow and failed offer Try again. Starting a session while one runs in another window shows the one that runs.
