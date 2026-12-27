# Dice screens

Parts and colours come from `look.md`. Mockups: `mockups/dice-tray.html`, `roll-from-sheet.html` and `roll-log.html`. The state switch above each page is not part of the app.

## Every result

- **Order:** the word, the net score, flags, margin. Then counts, the sum in words, dice, and what the player can do next.
- Successes include crits. Skulls get brackets only after a skull was rerolled, as in "0 [2] skulls".
- Red only for messy and bestial. Dice carry a tag: Bonus or Reroll.
- 8 dice in a row, 5 on phones. Hunger dice first, bonus dice last.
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

**Feedback:** Fields lock and dice tumble while rolling. Then the page moves to the result, and a screen reader reads word, score and flags.

## 2. Roll from the sheet

Serves DoD-3, DoD-4, DoD-18, DoD-19. For approved sheets.

**User flow**

1. The player picks an attribute. They may add one skill, Discipline, merit or background. A merit or background also rolls alone.
2. They tick the specialty, merits and flaws that apply. Nothing starts ticked.
3. They check the pool and roll.
4. They roll waiting bonus dice one at a time or all at once. New crits offer more.
5. "Reroll with Willpower" lets them pick 1 to 3 normal dice. They see the cost, then confirm or cancel.
6. "New roll" clears the picks. The old roll closes when the next one is rolled.

- *Nothing picked:* Roll is disabled: "Pick an attribute first."
- *No undamaged Willpower:* the reroll is disabled, with the reason.
- *Fourth die:* cannot be picked until another is taken off.
- *A waiting 10 is picked:* a line warns that its bonus die goes too.
- *Slow:* the button stays busy. The roll was sent once.
- *No answer:* Roll is locked. "Check for the result" finds the same roll or says that it never arrived. Only then can the player roll. Bonus dice and Willpower work the same, so nothing is paid twice.
- *Refused:* nothing rolled, nothing marked, picks kept.
- *Changed in another window:* the newest version of the roll shows.
- *Live connection lost:* rolling still works. The server uses the newest Hunger and difficulty.
- *Offline:* picks stay. Roll is disabled.

**Order of importance**

- Before: the picks, the pool with every part and its dice, modifier, difficulty, Roll.
- After: the result, bonus dice, Willpower, the pool, New roll.

**Interaction:** Picks are toggles, one for each group. Choosing a skill replaces a Discipline. On phones, a bar at the bottom keeps the pool and Roll in reach, and the lists make room for the result.

**Feedback:** The count changes with each tick. After a reroll, the Willpower boxes change and "1 Willpower damage marked" shows. With a hidden difficulty, the player reads "Difficulty hidden", "Net score" and "Pass not shown".

## 3. Roll log

Serves DoD-3, DoD-4, DoD-18, DoD-19.

**User flow**

1. Players and Storyteller open the log from the chronicle, newest first.
2. New rolls appear within 5 seconds. Bonus dice and rerolls change the same entry in its place.
3. The Storyteller sets a difficulty for a character's next roll, or on an entry, and may hide it.
4. The Storyteller switches the rules after a question. A line in the log marks it. Old rolls keep their rules.

- *Reading further down:* the page stays still. "1 new roll" offers to show it.
- *Empty:* says who rolls, and where.
- *Slow or failed:* grey shapes, then a message with Try again. No roll is lost.
- *Difficulty not saved:* the error shows in the form and says what players still see.
- *Live connection lost:* "Not live", with the time of the last update.
- *Offline:* the list stays, controls are disabled.

**Order of importance:** who and result, what made the pool and the difficulty, dice, then roller, time and rules. The Storyteller's controls come after the list, with a button to them on top on phones.

**Interaction:** Each entry has "Set difficulty" or "Change difficulty", for the Storyteller only. "Hide it from players" starts off.

**Feedback:** New entries carry "New", changed ones "Changed". In default V5, a bestial result under a hidden difficulty shows only to the Storyteller, who reads "Only you see bestial". The player's browser never receives it.
