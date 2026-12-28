# Characters

What a character is, who can change it and when. The numbers are in [character-rules.md](../character-rules.md), with ids that start with "C-". Dice are in [dice-rules.md](../dice-rules.md). Screens are in [design/character.md](../design/character.md). Who may do what in a chronicle is in [permissions.md](permissions.md) (DoD-9).

**Words**

- *Sheet:* everything a character holds, except notes and saved rolls. Saved rolls (DICE-100) never stop sending or approving.
- *Player:* the person who made the character. *Storyteller:* the Storyteller of the chronicle that the character is in.
- *Refused:* nothing changes, the page says why, and what was typed stays. The server refuses it also when the request does not come from a page of the app.
- "[Open: CH1]" and so on: not settled by the owner. The text beside it counts until then. The list is [at the end](#open-questions).

## 1. What a sheet holds

**CHAR-1.** A sheet holds these parts. After approval, the last two columns say who can change them.

| Part | Contents | Player, draft or waiting | Player, approved | Storyteller, approved |
| --- | --- | --- | --- | --- |
| Name | One text | Yes | No | Yes |
| Origin | Clan, generation, age, predator type, XP from earlier play | Yes | No | Yes |
| Skill build | One of three | Yes | No | No. It is not shown |
| Dots | 9 attributes, 27 skills with specialties, Disciplines with powers and rituals, merits, backgrounds, flaws with their dice, Blood Potency | Yes, within the limits | Only by spending XP, and CHAR-46 | Yes, without XP |
| Story | Concept, sire, ambition, desire | Yes | Yes | Yes |
| Convictions and touchstones | Pairs. Either half can be empty, not both | Yes | Yes | Yes |
| Weapons | Name, damage number, kind of damage, note | Yes | Yes | Yes |
| Equipment | Name, how many, note | Yes | Yes | Yes |
| Appearance and history | Two texts | Yes | Yes | Yes |
| Trackers | Health, Willpower, Hunger, Humanity, stains | Yes | Yes | Yes |
| XP | XP left and the log | Not there before the first approval. After a return, the player reads it | Reads it, buys | Reads it, awards, undoes |

**CHAR-2.** While a character waits, the Storyteller can read its whole sheet and change nothing in it.

**CHAR-3.** Nobody but the player and the Storyteller can read a sheet. A draft is read only by its player.

**CHAR-4.** The damage number of a weapon is empty or a whole number from 0 to 10. Its kind is "superficial", "aggravated" or not said. A roll with the weapon shows it and never changes its dice (DICE-120 to DICE-124). Equipment and stories change no roll.

## 2. States

| State | What it means |
| --- | --- |
| **Draft** | In no chronicle. Only the player sees it. Practice rolls only |
| **Waiting** | Sent to a chronicle. The Storyteller reads it. Practice rolls only |
| **Approved** | In play in that chronicle. Dots and origin are locked for the player |
| **Approved, without a player** | The player deleted their account. The Storyteller goes on with it |
| **Copy** | What the Storyteller keeps when an approved character goes. Read only for good |

**CHAR-5. Every allowed change of state.** All others are refused.

| # | From | To | Who | What happens |
| --- | --- | --- | --- | --- |
| 1 | None | Draft | Any logged in person | An empty sheet (CHAR-12) |
| 2 | Draft | Waiting | Player | Sends it (CHAR-23) |
| 3 | Waiting | Draft | Player | Takes it back. The Storyteller can no longer read it. No copy, no notice |
| 4 | Waiting | Draft | Storyteller | Sends it back with a message (CHAR-27) |
| 5 | Waiting | Approved | Storyteller | Approves it (CHAR-28) |
| 6 | Approved | Draft, and a copy | Player | Takes it back and stays in the chronicle [Open: CH9] |
| 7 | Approved | Draft, and a copy | Player | Leaves the chronicle |
| 8 | Approved | Draft, and a copy | Storyteller | Removes the player |
| 9 | Waiting | Draft | Player leaves, or the Storyteller removes the player | No copy. The Storyteller gets a notice when the player left |
| 10 | Waiting or approved | Draft | Storyteller | Deletes the chronicle. No copy |
| 11 | Approved | Approved, without a player | Player | Deletes their account |
| 12 | Waiting | Gone | Player | Deletes their account. The Storyteller gets a notice [Open: CH16] |
| 13 | Draft | Gone | Player | Deletes the draft (CHAR-9), or their account |
| 14 | Copy, or approved without a player | Gone | Storyteller | Deletes it, or deletes the chronicle |
| 15 | Waiting | Draft | Storyteller | Archives the chronicle (PERM-82). No copy |

**CHAR-6. In an archived chronicle,** only changes 7, 10, 11, 13 and 14 are possible, and 14 only by deleting the whole chronicle. PERM-81 lists what else still works. The sheet, notes and XP of its characters can be read, not changed. No character can be sent to it.

**CHAR-7. The copy** (changes 6, 7, 8) holds the sheet at that moment, trackers, XP left, the XP log, the date and the player's username. Nobody can change it or roll with it. Only the Storyteller reads it. When the player deletes their account, the username goes from the copy. In changes 6 and 7, the Storyteller gets a notice that stays until "Got it".

**CHAR-8. The draft** after changes 3, 4, 6 to 10 and 15 has the sheet as it was, trackers included. The player's list says why it is a draft again, until they close that message or send it again.

**CHAR-9. Deleting a draft.** The player can delete a draft, from the draft and from their list. The app asks first, with the name. The sheet and its notes go for good, shared ones too. Notes that stayed behind in a chronicle (CHAR-69) stay there. A waiting or approved character has to be taken back first. [Open: CH8]

**CHAR-10. One character for each chronicle.** A player has at most one waiting or approved character in a chronicle. Sending a second one is refused, with the name of the first. Extra characters stay with the player as drafts, not approved and outside the chronicle, in any number. To change characters, the player takes the first one back (CHAR-5) and sends the other. The Storyteller cannot send a character to their own chronicle. [Open: CH10]

**CHAR-11. Returning.** A player can send a draft to the chronicle it came from, or to another one that they are in.

1. The same chronicle, and nothing in C-29 changed: no limits. After approval it keeps its XP left and its log.
2. Anything else: the limits apply. After approval, XP left follows C-30 and the log starts new.
3. So that awards are not lost in case 2, the origin step shows the sum of awards that were not undone. The player types what counts into "XP from earlier play". The app does not add it by itself.
4. The Storyteller's copy stays in every case (PERM-74).

## 3. Creation

Serves DoD-6.

**CHAR-12.** A new draft has the start values of C-12, C-13 and C-39, no origin, no name and no chronicle. The list calls it "Unnamed character".

**CHAR-13. The steps** open in any order.

| Step | Holds | Says what is left |
| --- | --- | --- |
| 1. Origin | Name, concept, clan, age, generation, predator type, sire, XP from earlier play. Shows starting XP, Blood Potency and Humanity. A character that can pay for more Blood Potency buys it here | Needed fields that are empty |
| 2. Attributes | 9 attributes | Free ratings and XP |
| 3. Skills | Build, 27 skills, specialties | Free ratings, places for specialties, XP |
| 4. Disciplines | Spread, dots, powers, typed rituals | Free dots, powers, XP |
| 5. Merits | Merits, backgrounds, flaws with their dice | Free dots, flaw dots, XP |
| 6. Story | Ambition, desire, convictions and touchstones, weapons, equipment, appearance, history | Empty ambition, desire, conviction and touchstone. The rest is optional |
| 7. Check and send | A line for each step, the chronicle, the button | |

**CHAR-14.** Choosing an age offers only the generations of C-2, and choosing a clan only what C-3 and C-4 allow. A choice that no longer fits is emptied, and the page says so.

**CHAR-15.** Dots stop at the limit while the player edits (C-26). A dot that XP cannot pay is shown as out of reach, and tapping it changes nothing. A dot paid with XP is named as such.

**CHAR-16.** Without a build, skills take no dots. Another build can be picked at any time. Dots stay, and XP needed is counted again.

**CHAR-17. Clear** asks first, then does this in its own step only:

| Step | After Clear |
| --- | --- |
| Attributes | All at 1 |
| Skills | All at 0, no specialties. The build stays |
| Disciplines | None, with powers and rituals gone |
| Merits | No merits, backgrounds or flaws |

**CHAR-18. Lowering** a skill to 0 removes its specialties. Lowering a Discipline removes its highest powers until C-16 fits, and rituals above the new level. The page names what went.

**CHAR-19. Humanity in a draft** follows the origin (C-7) until the player changes it by hand. After that it stays as set. [Open: CH7]

**CHAR-20. Saving.** Every change to a draft or a waiting character is saved by itself: a choice at once, a text when the player leaves the field or stops typing for 2 seconds. "Saved" with the time appears only after the server confirmed it. A failed save is tried again, and the change stays on the page.

**CHAR-21. A draft for a chronicle.** A draft can name one chronicle that its player is in. It starts with the one from which the player opened creation, or with none, and changes in step 7. It decides which homebrew list is offered in step 5. The Storyteller does not see the draft. When the player leaves that chronicle, the draft names none.

## 4. Sending and approval

Serves DoD-7.

**CHAR-22. What must be filled in.** Name, clan, age, generation, predator type (not for a thin-blood) and skill build. Nothing else is needed. Free dots, powers, story fields and specialties may be empty, and the page lists what is. [Open: CH6]

**CHAR-23. Sending** is refused when:

1. a needed field is empty,
2. a limit is broken (C-28),
3. the player is not in the chronicle, or it is archived,
4. the player already has a waiting or approved character there, or is its Storyteller (CHAR-10),
5. a homebrew entry has a number of dots that its list no longer has.

The page lists every reason, each with a link to its step. The draft stays whole.

**CHAR-24.** Before sending, the page says that the Storyteller will see the whole sheet, and the amount of XP from earlier play. Notes that are only for the player stay private.

**CHAR-25.** While a character waits, the player can still change everything. The needed fields cannot be emptied, and a change that breaks a limit is refused. Clan, age, generation, predator type, build and XP from earlier play are saved together with one button, so that a new age and generation can go in one step.

**CHAR-26.** The Storyteller sees the name, clan, player, time of sending and XP from earlier play, and can open the sheet. The start Humanity stands beside the current one when they differ.

**CHAR-27. Sending back** needs a message. The sheet does not change. The player reads the message, who sent it and when, on top of the draft, until they send it again.

**CHAR-28. Approving** counts for the sheet that the Storyteller saw. If the player changed it since the page showed it, approving is refused, the newest sheet shows, and the Storyteller can approve that one. If it was taken back, approving is refused and the page says so.

**CHAR-29.** Approving does this at once: dots and origin lock, the XP from earlier play is accepted, XP left is set (C-30, or CHAR-11 for one that returns) with its line in the log, and rolls from the sheet go into the chronicle's log. Trackers keep their values.

## 5. The sheet in play

Serves DoD-3 and DoD-7.

**CHAR-30. Trackers** follow C-39 to C-43. Every tap is saved at once.

**CHAR-31. Humanity and stains** change together in one dialog, with Save. The player and the Storyteller can set any value in the range, in every state that they can change. The app asks for no reason and refuses only values out of range. [Open: CH7]

**CHAR-32. Heal, Rouse check, Remorse, sleep and Accept the loss** are for approved characters. The player presses them, or the Storyteller for them, for example when the player is away. Each one asks first and names what will happen. The server rolls the die, saves the result and the tracker together, and never one without the other. Drafts and waiting characters change trackers by hand only.

**CHAR-82. Rouse check.** A button beside Hunger rolls one Rouse check (R1 to R9), for a power, a Blood Surge, waking up or anything else that uses the Blood. Its question names what can happen to Hunger. If the character's Blood Potency allows a second die (C-38), the question has a tick "For a Discipline power up to level 2", with the right number, which starts unticked. The server reads Blood Potency and Hunger at that moment. If Blood Potency allows no second die, or another level than the question showed, it rolls nothing and the page asks again with the new numbers. Hunger changes at once with the die. The check adds nothing to a pool: Blood Surge dice are still entered as a modifier. At Hunger 5 the button is off, and the sheet says that the Storyteller decides what happens. [Open: CH18]

**CHAR-33.** Every Rouse check, also that of Heal, and the Remorse roll appear in the chronicle's roll log for the character's player and the Storyteller, with the dice and what changed. Other players do not see them at all, because trackers are not for them (PERM-105).

**CHAR-34. Undo beside a tracker** puts back the value from before the last change by the same person. It is offered until the page is loaded again, and refused when someone else changed that tracker since. It does not undo Heal, a Rouse check, Remorse or a Willpower reroll, because their dice stay in the log.

**CHAR-35. When someone else changes a tracker,** the sheet shows the new value, who set it and when, within 5 seconds.

**CHAR-81. A tracker full of damage** (C-52) is told to both sides within 5 seconds, in a chronicle where it takes dice. In homebrew dice it takes none, and nobody gets a sign or a notice. The sheet says "Health is full: −2 dice on physical rolls", or "Willpower is full: −2 dice on social and mental rolls", beside the tracker for as long as it lasts. The Storyteller sees the same on the dashboard card, and gets a notice that names the character. The notice goes with "Got it", or by itself when the tracker is no longer full or the rule is switched on.

**CHAR-36. Weapons, equipment, convictions and touchstones** are lists. Add, Edit and Remove work for the player and the Storyteller, and Remove asks first. A weapon or an item needs a name. "How many" is a whole number from 0 to 9,999 and starts at 1.

**CHAR-37.** Story, weapons, equipment, convictions, appearance and history cost no XP and need no approval. They are saved with a button, not while typing.

**CHAR-38. The Storyteller's edit** of an approved character changes everything in the last column of CHAR-1. It costs no XP. C-28 says which limits stay. The player sees the new values, and the XP log does not show dots changed this way. Undo puts back the last change, as in CHAR-34.

**CHAR-39.** When the Storyteller changes the age or the XP from earlier play, XP left changes by the same amount, with a line in the log. XP left never falls below 0, and the line shows what really changed. [Open: CH17]

**CHAR-40. What is unfinished** is named on the sheet: a Discipline dot without a power, an empty ambition or desire, a conviction without a touchstone. None of it stops play.

## 6. XP

Serves DoD-8. Prices are in C-31 to C-37.

**CHAR-41. XP left** is the sum of all changes in the log. It is never below 0.

**CHAR-42. Awards.** The Storyteller gives 1 to 500 XP to one or more approved characters of the chronicle, with one amount and one reason for all. Either every picked character gets it or none does. Each gets a line in its own log, and each line can be undone by itself. The player reads the amount and the reason in the log. No approval, no message to close.

**CHAR-43. Purchases.** The player picks a trait, sees the price and what will be left, and confirms. The dot counts at once and needs no approval. Only the player buys.

**CHAR-44.** The server checks the state, the current rating, the price and XP left at that moment. If one is not what the page showed, nothing is bought, no XP is spent, and the page says what changed.

**CHAR-45. Every trait shows one of four things** in the place of its button: the price; the price as out of reach, with how much is missing; "Full" at its highest rating (C-37); or "Cannot be raised" with the reason, for a retired homebrew entry and for one that the player typed (C-49).

**CHAR-46. Powers.** A new Discipline dot gives one power. The player picks it with the purchase or later, and it must fit C-16 and C-17. A picked power can be changed only by the Storyteller. Picking a missing power costs nothing and needs no approval.

**CHAR-47.** A new merit or background can get a short detail, such as who the contact is, with the purchase. Later, only the Storyteller changes it.

**CHAR-48. Notices.** The Storyteller gets a notice of every purchase: player, character, what, price, when, XP left. All purchases of one character stand in one notice.

- "Got it" removes the purchases that the notice showed when it was pressed. One that came after stays.
- A notice stays until then, also when the purchase was undone.
- It changes nothing on the sheet. It is not an approval.

**CHAR-49. Undo.** Only the Storyteller undoes purchases and awards, of approved characters. The XP goes back, or the award is taken back, and the sheet loses what was bought.

| What | Undo is refused when |
| --- | --- |
| A dot | The trait no longer has the rating that this purchase gave. The page names what has to be undone first, or says that the Storyteller changed it |
| The first dot of a skill | The skill has a specialty that did not come free with this dot |
| A Discipline dot | The sheet has a ritual, ceremony or formula above the new level |
| A specialty, ritual, or new entry | It is no longer on the sheet |
| An award | XP left is smaller than the award |
| Something undone already | Always |

**CHAR-50.** Undoing a Discipline dot also removes the power that came with it, and then the highest powers until C-16 fits. Undoing the first dot of a skill removes its free specialty (C-32).

**CHAR-51. The log** is kept newest first. Each line has what, who, when, the change and the XP left after it. Lines are: approved with XP left, award, purchase, undo, and a changed start (CHAR-39). An undo is a new line, and the old line stays and says "Undone later". Nobody can edit or delete a line. The first line cannot be undone.

*Example.* Approved with 15. Award 3: 18 left. Occult 2 for 6: 12 left. Undo Occult 2: 18 left. Undo the award: 15 left. The log has 5 lines.

**CHAR-52.** The player and the Storyteller read the same log. Other players do not see it.

## 7. Homebrew entries

Serves DoD-13. Dots, dice and prices are in C-48, C-49 and C-50.

**CHAR-53.** Only the Storyteller adds, edits, retires and brings back entries. Every player in the chronicle can read the list.

**CHAR-54.** An entry needs a name and at least one number of dots. Texts and "When it applies" may be empty. A name can stand only once in a chronicle's list, retired entries included. Capitals and spaces around it make no difference.

**CHAR-55.** Players pick entries where they pick the others of that kind, marked as homebrew: in creation, for the chronicle that the draft names, and with XP after approval.

**CHAR-56. Editing** an entry changes every sheet that has it, at once: name, texts, dice, when it applies. It never changes dots or XP, and never a roll that was made. The form says how many waiting and approved sheets have it. Drafts are not counted, because only their players know of them. While a waiting or approved character has an entry, its kind cannot change, and a number of dots that such a character has cannot be unticked. The page names those characters. [Open: CH12]

**CHAR-57. Retiring** asks first and names the waiting and approved characters that keep it. A retired entry stays on every sheet that has it, drafts included, still counts in rolls, and still follows edits. It cannot be picked or raised. The Storyteller can bring it back, and then it can be picked again. [Open: CH12]

**CHAR-58.** Someone who picks an entry just after it was retired gets nothing and pays nothing. Their other choices stay.

**CHAR-59.** Entries cannot be deleted.

**CHAR-60. Away from the chronicle.** When a character leaves, or the chronicle is deleted, its homebrew entries stay on the draft with their dots and the text and dice they had then, as entries typed by the player (C-49). A new Storyteller sees them marked as homebrew. Back in the same chronicle, they are linked to the list again, unless the player changed them. The Storyteller's copy keeps the old text. [Open: CH13]

## 8. Notes

Serves DoD-11.

**CHAR-61.** A note belongs to one character and is written by its player. It has a title, a text, the date it was written, and who can read it. A note with readers also has the date it was shared. The Storyteller's own notes on a sheet, their story notes and the notes of the coterie are something else (PERM-120, PERM-170, PERM-190).

**CHAR-62. Who can read it**

| Choice | Readers |
| --- | --- |
| Only me | The writer. Not the Storyteller |
| Me and the Storyteller | The writer and the Storyteller |
| Everyone in the chronicle | The writer, the Storyteller and every player in it, also those who join later [Open: CH15] |

**CHAR-63.** Every new note starts at "Only me". The last choice is never remembered. A note can be shared only while its character is waiting or approved. For a draft, the other two choices cannot be picked, and the page says why.

**CHAR-64.** Each choice names its readers. The button says with how many others the note will be shared. A save that gives a note more readers asks first, with their names.

**CHAR-65.** Notes are saved with a button, never while typing. A note needs a title. When saving fails, the note is neither saved nor shared.

**CHAR-66.** Only the writer edits a note, changes its readers or deletes it. Deleting asks first. The app says that people may have read it already.

**CHAR-67.** A note that is no longer shared cannot be opened by others from that moment. Their page says "No longer shared" and does not say whether it was deleted.

**CHAR-68.** The writer's notes are listed newest first. Shared notes stand on the chronicle's page, newest shared first, for those who may read them. "Previous" and "Next" follow the list that the reader came from.

**CHAR-69. When a shared note stays.** [Open: CH14]

1. The character goes back to a draft and the player stays in the chronicle: shared notes stay shared, and the writer can still change them or stop sharing. When this character is then sent to another chronicle, its notes that are shared in the first one are treated as in case 2, so the new Storyteller cannot read them.
2. The player leaves or is removed: notes that were only theirs go with the draft. Each shared note stays in the chronicle as it was, with the same kind of readers. Nobody can change it. The player has their own copy with the draft, at "Only me", and can no longer open the one in the chronicle. The leave dialog says so, with the number of shared notes.
3. The player deletes their account: the same, without a copy and without their username.
4. The chronicle is deleted: notes that stayed behind go. The others go back to "Only me".

**CHAR-70.** In an archived chronicle, notes of its characters are read only, as in CHAR-6. The writer can still stop sharing one.

## 9. Two places at once

Serves DoD-20.

**CHAR-71.** Every save says which value the page started from. If the server has another value by then, the save is a conflict. A conflict concerns one part, and all other parts are saved. The parts are: each tracker (Humanity and stains are one), each trait with its dots, powers and specialties, each field of the origin and story, each entry in a list, each note.

**CHAR-72. What happens in a conflict**

| Part | Result |
| --- | --- |
| Tracker, dot, choice from a list, between two people | The first one counts. The second is not saved. That person sees the new value and who set it |
| Text | Both versions stand side by side, with the time and who wrote it. The person picks one |
| Any field of a draft or waiting character, changed by its player on two devices | Side by side, only for fields that differ |
| Note | Keep one, or keep both as two notes. The readers stay as they were last saved |
| An entry was removed while it was edited | Nothing is saved. The text stays, and can be added as a new entry |

If both set the same value, there is no conflict.

**CHAR-73. Two actions at the same moment.** The server does one first. The second is checked against the result.

| First | Second | Result |
| --- | --- | --- |
| Purchase for 9 of 15 XP | Another purchase for 9 | Refused, 6 XP left |
| Purchase | The same purchase, sent again after no answer | Counts once. The answer is that of the first |
| Purchase | Undo of an award that no longer fits | Undo is refused |
| Storyteller changes a dot | Player buys the next dot of that trait | Refused, the new price shows |
| Player takes the character back | Storyteller edits, awards, approves, undoes or sends it back | Refused, the page says who took it back and when |
| Storyteller approves | Player takes the waiting character back | Refused, the character is approved. The player can take it back as in change 6 |
| Storyteller archives the chronicle | Any change of a sheet | Refused, with the time of archiving |
| Storyteller retires an entry | Player picks it | CHAR-58 |
| Heal | Heal from another page | The second one rolls only if C-44 still allows it, after a new question with the new numbers |
| Rouse check or Heal | A Rouse check from another page | The second one rolls only if Hunger is still below 5, after a new question with the new numbers |
| A character leaves | An award to several that includes it | Refused for all. The page names who left, and the other ticks, amount and reason stay |

**CHAR-74. No answer.** After 10 seconds the page says that it still waits. It asks the server whether the action arrived before it offers to try again. A purchase, award, undo, Heal, Rouse check, Remorse, Accept the loss, sending and approving never count twice.

**CHAR-75. Offline,** sheets, notes and logs that were loaded can be read. Nothing can be changed.

## 10. Text

**CHAR-76.** Names, notes and all other texts accept every language, also in one text, from left to right and from right to left. A name written from right to left does not turn the sentence around it.

**CHAR-77.** The app makes text plain before it is saved, and the server does the same with every request:

1. Letters and digits that imitate a font become plain ones: "𝕸𝖆𝖗𝖆" becomes "Mara".
2. Characters that nobody can see are removed, except where a script or an emoji needs them, such as the joiner in Persian.
3. More than 3 general accents piled on one letter are cut to 3. Marks that belong to a script, as in Arabic, Thai or Burmese, stay.
4. Spaces around a name or title are removed. One without anything visible counts as empty.

| Case | Typed | Saved |
| --- | --- | --- |
| CHAR-T1 | ليلى | The same |
| CHAR-T2 | 𝕸𝖆𝖗𝖆 | Mara |
| CHAR-T3 | Ｍａｒａ | Mara |
| CHAR-T4 | می‌روم (with its joiner) | The same |
| CHAR-T5 | Nguyễn, 山田, Ólafur 🦇 | The same |
| CHAR-T6 | "a" with 10 accents | "a" with 3 accents |
| CHAR-T7 | A name of only spaces or only a zero width space | Refused, the name is empty |
| CHAR-T8 | "Mara" with a zero width space inside | Mara |

**CHAR-78. Lengths,** counted in Unicode characters after CHAR-77. Text that is too long is never cut. It is refused, with the number of characters to remove.

| Text | At most |
| --- | --- |
| Names, titles, concept, sire, specialty, power, ritual, detail, "When it applies" | 120 |
| Ambition, desire, conviction, touchstone, note of a weapon or item, text of a homebrew line | 600 |
| Appearance, history | 5,000 |
| Text of a note | 10,000 |
| Reason for an award | 200 |
| Message when sending back | 1,000 |

**CHAR-79.** A list on a sheet holds at most 40 entries: weapons, equipment, convictions, specialties of one skill, rituals of one Discipline, and merits, backgrounds and flaws together. Adding one more is refused.

**CHAR-80.** Text is shown as text. Code and markup in it do nothing. Links work only as ARCH-66 says.

## Open questions

The recommended answer is what the text says now.

| Id | Question | Recommended answer | Where |
| --- | --- | --- | --- |
| CH1 | Does the app add the clan flaw of a Nosferatu or Caitiff by itself? | No. It says that Repulsive 2 or Suspect 1 belongs to the clan and does not count in the 2 free flaw dots. The Storyteller checks | C-11, C-53 |
| CH2 | Thin-bloods: does the free dot of alchemy need the merit, do the 3 extra merit dots go only to thin-blood merits, and does a predator type give them its Discipline dot? | Yes, yes, no | C-6, C-14, C-18 |
| CH3 | Does a Blood Leech of the 14th generation or later start with Blood Potency 1? | No, 0 | C-8 |
| CH4 | Does a new character start at Hunger 1? | Yes, as in official V5 | C-39 |
| CH5 | What goes first when lower Stamina, Composure or Resolve leaves too few boxes for the damage? | Superficial, then aggravated | C-40 |
| CH6 | What must be filled in before sending? | Name, clan, age, generation, predator type and skill build | CHAR-22 |
| CH7 | How is Humanity edited? | The player and the Storyteller set it freely, in every state. The Storyteller sees the start value when approving | CHAR-19, CHAR-31 |
| CH8 | Can a player delete a draft? | Yes, after a question | CHAR-9 |
| CH9 | Can a player take back an approved character and stay in the chronicle, for example to play a new one? | Yes. The Storyteller keeps a copy and gets a notice | CHAR-5 |
| CH10 | Can the Storyteller have a character in their own chronicle? | No | CHAR-10 |
| CH12 | Does editing a homebrew entry change sheets that have it? Can a retired one be raised or come back? | Edits count at once, but dots in use stay. A retired one cannot be raised, and can come back | CHAR-56, CHAR-57 |
| CH13 | What happens to homebrew entries when a character goes to another chronicle? | They stay as typed entries, and the new Storyteller checks them | CHAR-60 |
| CH14 | What happens to shared notes when a player leaves? | They stay readable and cannot be changed. The player keeps an own copy | CHAR-69 |
| CH15 | Can players who join later read older notes for everyone? | Yes | CHAR-62 |
| CH16 | Does a waiting character stay when its player deletes the account? | No, it goes with the drafts | CHAR-5 |
| CH17 | What if the Storyteller lowers the start XP below what is spent? | XP left stops at 0 | CHAR-39 |
| CH18 | Can a player press "Rouse check" at Hunger 5? | No, as for Heal. The Storyteller decides at the table what happens | CHAR-82 |
| CH19 | Does the app roll the second die that Blood Potency gives for low Discipline powers? | Yes, when the player ticks it before the check. The table in C-38 names the levels | CHAR-82, R5 to R9 |
