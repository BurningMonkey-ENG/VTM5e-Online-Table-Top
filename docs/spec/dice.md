# Specification: dice

What the app does with dice. The rules of the game, their terms and every numbered case are in `../dice-rules.md`. This file does not repeat them. Screens are in `../design/dice.md`, looks in `../design/look.md`.

Serves DoD-1 to DoD-4, and the dice parts of DoD-9, DoD-12, DoD-18, DoD-19 and DoD-20. Who may do what is in the permission table in `permissions.md`.

A mark such as [Open: DICE-Q3] means that the owner has not decided yet. The text beside it counts for now. Section 13 lists them all.

## 1. Kinds of rolls

| Kind | Where from | Stored, in the log | Marks Willpower | Rules | Difficulty |
| --- | --- | --- | --- | --- | --- |
| Tray roll | Dice tray, no account needed | No | No | Homebrew or default V5, picked by the visitor | Set by the visitor, always visible |
| Practice roll | Sheet that is not approved | No | No | See DICE-2 | None |
| Table roll | Approved sheet in a chronicle that is not archived | Yes | Yes | The rules of the chronicle at the moment of the roll | Set by the Storyteller, or decided at the table |

- **DICE-1.** Of these three, only a table roll is stored. The server keeps no record of tray and practice rolls, and they never appear in a log.
- **DICE-2.** A practice roll uses the rules of the chronicle that the character waits in. A draft that names a chronicle uses the rules of that one. A draft without a chronicle uses all five homebrew rules. [Open: DICE-Q7]
- **DICE-3.** Whether a roll is a practice roll or a table roll follows from the status of the character on the server, not from what the browser says.
- **DICE-4.** In an archived chronicle nobody can make a table roll, add a step or change a difficulty. The log stays readable.

## 2. The engine

- **DICE-5.** Counting, scoring and checking steps are done in one engine: pure functions without a random source, clock, storage, network or screen inside. The same input always gives the same output. The input is never changed.
- **DICE-6.** The engine never draws a die. The caller passes the faces in, and the engine checks them. So every case in `../dice-rules.md` can be tested with fixed dice.
- **DICE-7.** The engine does these things:

| Function | Goes in | Comes out |
| --- | --- | --- |
| Build a pool | Picked traits with their dots, Blood Potency, ticked entries with their dice, specialty yes or no, modifier | The pool, and its parts in order, with "Raised to the smallest pool" as a part if E6 applied |
| Split a pool | Pool, Hunger | Number of hunger dice and normal dice |
| Start a roll | The four scoring rules, each on or off; the faces of the hunger dice; the faces of the normal dice | A roll |
| Roll bonus dice | A roll; how many normal and how many hunger bonus dice; their faces | The roll with the new dice, or a refusal |
| Reroll with Willpower | A roll; which dice; their new faces | The roll with the new faces, or a refusal |
| Score for the Storyteller | A roll; difficulty: none, a number with visible or hidden, or "at the table"; the number of a weapon, if any | The full result (DICE-9), with the damage if section 14 of `../dice-rules.md` gives one |
| Score for a player | The same | Only what a player may receive (section 8) |
| Rouse check | Hunger, whether a second die is allowed, one or two faces | The new Hunger, or that a second face is needed |
| Remorse roll | Number of empty Humanity boxes without a stain, Humanity, faces | The number of dice needed, the new Humanity |

- **DICE-8.** A roll in the engine holds the four scoring rules and every die. A die has its kind, whether it is a start die or a bonus die, which die offered it, every face it has shown in order, and whether its bonus die waits. The last face counts. The roll also holds how many rerolls were made.
- **DICE-9.** The full result holds: net score; counts of successes, fails, skulls, crits and pairs; all skulls the roll has had; whether a skull was rerolled; passed, failed or minor success; by how much, if there is a difficulty; crit flag (none, clean, messy); bestial yes or no; "bestial if it fails" yes or no; bonus dice waiting, normal and hunger; whether another reroll is allowed by the rules. With "at the table", passed or failed is left out, except that a roll that fails under every difficulty may be named a failure as section 12 of `../dice-rules.md` says.
- **DICE-10.** The engine refuses the following. A refusal names its reason and leaves the roll as it was:

| Step | Refused when |
| --- | --- |
| Any | A face is not a whole number from 1 to 10. The number of faces differs from the number of dice |
| Bonus dice | None are asked for. More are asked for than wait, for that kind |
| Reroll | No die, more than 3 dice, a hunger die, the same die twice, or a die that is not in the roll. The rules allow no further reroll |
| Score | The difficulty is a number below 1 or not whole |
| Pool | Nothing is picked that can be rolled. Two other traits are picked. A flaw is picked to be rolled |

- **DICE-11.** The engine does not know the sheet's Willpower. The server checks it (DICE-41).

## 3. Drawing dice

- **DICE-12.** The server draws every face, for all three kinds of rolls, for bonus dice, rerolls, Rouse checks and Remorse rolls. It uses a cryptographically secure random source. Each face from 1 to 10 is equally likely, and no die depends on another.
- **DICE-13.** Faces, scores and flags sent by a browser are ignored or refused. They never enter a table roll.
- **DICE-14.** A step that is refused has drawn nothing that anyone can see. No message reveals faces that were not used.

## 4. Limits

- **DICE-15.** Whole numbers only. Both the page and the server check these limits. [Open: DICE-Q6]

| Number | From | To | Starts at |
| --- | --- | --- | --- |
| Dice, in the tray | 1 | 30 | 5 |
| Hunger, in the tray | 0 | 5 | 2 |
| Modifier, tray and sheet | −10 | +10 | 0 |
| Difficulty, tray and Storyteller | 1 | 20 | None |

- **DICE-16.** "None" is a difficulty of its own, one step below 1. The number 0 is not a difficulty.
- **DICE-17.** The pool has no upper limit of its own. The limits of its parts are enough. Bonus dice have no limit.
- **DICE-18.** A number past a limit is changed to that limit, and never blocks Roll.
  - A typed number that is too high, or a negative one that is too low, changes at once. Any other number that is too low, such as 0 dice, may still become a right one. It changes when the person leaves the field, and until then counts as the lowest number. For the difficulty the lowest is "None", and a typed 0 means the same, so it changes without a note.
  - A short note below the field says so: "The most is 30, so we changed it to 30." or "The least is 1, so we changed it to 1."
  - "+" at the highest number and "−" at the lowest change nothing. The same place then says "The most is 30." or "The least is 1.", for the difficulty "The least is None."
  - The note shows only then. It is spoken when the reader is done. It goes when that number changes or with the next roll.
  - An empty field never blocks Roll either. Empty dice count as 1, empty Hunger and an empty modifier as 0, and an empty difficulty as "None". The field shows that once it is left, without a note.
  - A decimal number, with a point or a comma, counts as the next lower whole number: 2.5 as 2, and −2.5 as −3. The rules above then apply to that number. The field shows it once it is left, without a note.
  - Any other text shows an error below the field that names both limits. Roll is off until it is corrected.
  - The server changes nothing. It refuses a request outside the limits without rolling.

## 5. Dice tray (DoD-2)

- **DICE-19.** Anyone opens the tray without an account. It has dice, Hunger, modifier, difficulty and the choice between homebrew (all five rules on) and default V5 (all five off). It starts on homebrew. A link opens the rules.
- **DICE-20.** The pool is dice plus modifier, at least 1. Hunger is taken from the final pool. The page says so when a pool was raised to 1, and when every die is a hunger die because Hunger is higher than the pool.
- **DICE-21.** The Roll button counts the final pool, as in "Roll 5 dice" and "Roll 1 die".
- **DICE-22.** Bonus dice and rerolls work as in sections 6 and 7 of `../dice-rules.md`. The tray marks nothing.
- **DICE-23.** A changed field does not change the result that shows. That result keeps its rules, pool and difficulty, also for its bonus dice and rerolls.
- **DICE-24.** If no answer comes, that roll or step is lost and does not count. The page says so, keeps the numbers and the last result, and never sends again by itself. The visitor can press the button again.

## 6. Roll from a sheet (DoD-3)

- **DICE-25.** The picks are those of section 3 in `../dice-rules.md`. Nothing starts ticked. Nothing is added that the player did not pick, except the Blood Potency bonus of a picked Discipline and, with "Full trackers take no dice" off, the −2 dice for a tracker full of damage.
- **DICE-26.** The panel lists as tickable: the specialties of the picked skill, and every merit, background and flaw with dice other than 0. An entry that is rolled for its dots is not tickable. Entries without dice are named as adding no dice. Several specialties of one skill can be ticked, but add 1 die together (P6).
- **DICE-27.** The dice of a homebrew entry are those of the line for the dots on the sheet. How lines work is in the character part of the specification.
- **DICE-28.** Before the roll, the panel shows each part with its name and dice, the pool, how many of its dice are hunger dice, "Health is full: −2 dice" or the same for Willpower if it counts, and the difficulty: the number and "Set by the Storyteller", "Difficulty hidden", "No difficulty", or "Decided in play, at the table".
- **DICE-29.** The browser sends only which traits, entries and weapon are picked, and the modifier. The server reads dots, dice, the weapon's name and number, damage, Blood Potency, Hunger, rules and difficulty as they are at that moment and builds the pool from them. If they differ from what the panel showed, the server's values count and the result shows them.
- **DICE-30.** The server refuses a pick that is not on the sheet, and rolls nothing.
- **DICE-31.** A character has at most one open roll: the latest table roll. The next table roll of that character closes it. Closed rolls take no more bonus dice or rerolls. Practice rolls close nothing.
- **DICE-32.** The open roll also closes when the character stops being approved in that chronicle.
- **DICE-33.** After closing the panel or reloading, the player opens the character's open roll again from its entry in the log, with "Continue this roll". Only someone who may roll for the character sees this. [Open: DICE-Q10]
- **DICE-34.** A practice roll says "Practice roll. Not in the log. Nothing is marked." If an answer is lost, DICE-24 counts.

- **DICE-96.** *The Storyteller rolls for a player*, for example when the player is away. "Roll for this character" stands on the dashboard card and on the sheet of every approved character, also of one without a player. It opens the same panel. Everything counts as if the player had rolled: Hunger, the difficulty for the next roll, bonus dice, rerolls with their Willpower damage. The log names the character and "Rolled by the Storyteller".
- **DICE-97.** The player and the Storyteller can both continue the open roll of a character. DICE-66 decides when they do it at the same moment.
- **DICE-98.** What a full tracker takes off stands in the log as a part of the pool, with the same words as on the panel: "Health is full: −2 dice", or the same for Willpower. Everyone who reads the log sees that part, as they see the hunger dice.

### Weapons (DoD-3)

- **DICE-120.** The panel has a choice "Weapon" with the weapons of the sheet and "No weapon", which is where it starts. One roll has at most one weapon. Without weapons on the sheet the choice is left out.
- **DICE-121.** A weapon adds no dice. Section 14 of `../dice-rules.md` says when its damage shows. Dice that a table gives for a weapon go into the modifier.
- **DICE-122.** The roll keeps the weapon's name, number and kind of damage as they were. A later change on the sheet does not change it (DICE-71). The weapon cannot be changed after the roll.
- **DICE-123.** The entry in the log shows the weapon to everyone, because it stands among what made the roll. The damage total shows only to those who may read by how much the roll passed (DICE-44).
- **DICE-124.** No tracker changes. The app does not know who was hit.

### Modifiers for a scene, if time allows (DoD-30)

- **DICE-125.** A modifier for a scene has a name, dice and the rolls it counts in (section 15 of `../dice-rules.md`). The Storyteller gives one to one or more approved characters. A player can add one to their own. A character has at most 10.
- **DICE-126.** A merit, background, flaw or homebrew entry with dice has "Use for this scene" in the roll panel. Then it starts ticked in every roll until the scene ends, with the dice of the sheet. Unless it is picked as a trait to roll, it counts once.
- **DICE-127.** These two are the only things that start ticked, as an exception to DICE-25. The panel shows each as a part with its name and "for this scene". The player can untick it for one roll. The entry in the log then says "Heavy rain −1 left out", only for the Storyteller and the character's player.
- **DICE-128.** The sheet shows what counts for the scene beside the bar for rolling, for the player and the Storyteller, so that nothing is forgotten there.
- **DICE-129.** "End the scene" on the dashboard removes all of them from every character of the chronicle, after a question. The player can remove what they added. Only the Storyteller removes what the Storyteller gave. They also go when the character stops being approved. The end of a session does not end the scene.
- **DICE-130.** In a roll, the name and dice stand in the log for everyone, as every part of a pool. The form says so. A modifier that is not in a roll is seen only by the character's player and the Storyteller.
- **DICE-131.** The server adds what counts at the moment of the roll. The browser sends only which ones were unticked or ticked.

### Saved rolls, if time allows (DoD-27)

- **DICE-100.** "Save this roll" in the roll panel, before or after rolling, keeps the picks under a name: traits, ticked specialties and entries, the weapon, and the modifier. It keeps no dice, dots, Hunger, rules or difficulty, and nothing that counted only for a scene.
- **DICE-101.** Saved rolls belong to one character and stand on its sheet beside the bar for rolling, in the order they were saved. Picking one replaces the picks, except what counts for the scene now, and opens the panel. It never rolls by itself, and DICE-29 decides the values.
- **DICE-102.** The panel then shows everything as if picked by hand. It can be changed, and that does not change the saved roll.
- **DICE-103.** If something in a saved roll is no longer on the sheet, the panel opens with the rest and names what is missing. If nothing that can be rolled is left, Roll is off and the panel says why.
- **DICE-104.** The player saves, renames and deletes them, in every state of the character. The Storyteller can use them when rolling for the character, and not change them.
- **DICE-105.** A character has at most 20. A name stands once for a character. Capitals and spaces around it make no difference.
- **DICE-106.** They go along with the character as part of it (PERM section 7). A copy does not hold them.

## 7. Bonus dice and Willpower as steps

- **DICE-35.** Bonus dice and rerolls are later steps on the same roll. They change its dice, never its pool, rules, time or place in the log.
- **DICE-36.** Steps can come in any order and number, as far as the rules of the roll allow.
- **DICE-37.** The player rolls one waiting bonus die of a chosen kind, or all that wait at that moment, both kinds together. "All" is one step. Crits among the new dice offer more, but are not rolled in the same step.
- **DICE-38.** A bonus die is never rolled without the player asking.
- **DICE-39.** For a reroll, the player picks 1 to 3 normal dice, sees the cost, then confirms or cancels. A fourth die cannot be picked. If a picked die has a bonus die waiting, a line warns that this offer goes. The offer goes when the reroll is made, not when the die is picked.
- **DICE-40.** For a table roll, new faces and 1 superficial Willpower damage are saved together. Either both happen or neither. The box that is marked is the next undamaged one, as in the character part of the specification.
- **DICE-41.** The server refuses a reroll when the sheet has no undamaged Willpower at that moment. For a practice roll, the page does so when the roll already has as many rerolls as the sheet has undamaged Willpower. The button is disabled with the reason beside it.
- **DICE-42.** Changing the Willpower tracker by hand never changes a roll.

## 8. What a player's browser may receive (DoD-4)

"Player" here is everyone in the chronicle except its Storyteller, also the one who rolled.

- **DICE-43.** The server decides what is left out. It is not enough to hide it on the page. This holds for every answer, live update, page source, stored copy in the browser, error message and data download.
- **DICE-44.** For a stored roll, a player receives:

| Part | Visible or none | Hidden | At the table |
| --- | --- | --- | --- |
| Dice, all faces, counts, sum, net score, crit flag | Yes | Yes | Yes |
| Pool parts, Hunger, rules, times, names | Yes | Yes | Yes |
| That there is a difficulty | Yes | Yes | No difficulty exists |
| The number | Yes | Never | No |
| Passed or failed, by how much | Yes | Never | No |
| The weapon: name, number, kind of damage | Yes | Yes | Yes |
| The damage total | Yes | Never | No |
| Bestial, "Skulls subtract" on | Yes | Yes | Yes |
| Bestial, "Skulls subtract" off | Yes | Never | "Bestial if it fails" |

  The exact words, also at a net score of 0, are in section 12 of `../dice-rules.md`.

- **DICE-45.** Two rolls that differ only in the number of a hidden difficulty give a player exactly the same data, apart from ids and times. A time of change counts only changes that the player can see, so a changed hidden number shows nowhere. Fields that are left out are not sent as empty, crossed out or locked in a way that depends on the number or the result (compare A16 and A17).
- **DICE-46.** If the Storyteller changes only the number of a hidden difficulty, players receive no update, and the entry gets no "Changed" badge for them.
- **DICE-47.** A hidden difficulty for the next roll is treated the same before the roll: the player learns only that there is one.
- **DICE-48.** A request by a player for the number, the pass or the hidden flag of any roll is refused, or answered without them.

## 9. Setting a difficulty

- **DICE-49.** Each chronicle has one of three difficulty rules. How they are chosen is in the chronicle part of the specification.

| Rule | Storyteller can set difficulties | "Hide it from players" starts |
| --- | --- | --- |
| Players see it | Yes | Off |
| Players see only that there is one | Yes | On |
| Decided at the table | No | The app has no form for it |

- **DICE-50.** In the first two, only the Storyteller sets a difficulty. A player cannot set, change or remove one, on their own roll either. The server refuses it.
- **DICE-51.** *For the next roll:* the Storyteller picks one approved character, a number and hidden or not. Each character has at most one such difficulty. Setting it again replaces it, and "None" removes it.
- **DICE-52.** It counts for the next table roll of that character, whoever rolls it. That roll takes it over in the same moment, and the character has none again. A practice roll, a refused roll, a bonus die or a reroll does not use it up.
- **DICE-53.** *On an entry in the log:* the Storyteller sets, changes, removes, hides or reveals the difficulty of any stored roll, open or closed. The result words follow at once for everyone. Dice, net score, Willpower and bonus dice do not change.
- **DICE-54.** The tick "Hide it from players" can differ from the chronicle's rule for each difficulty. Changing that rule does not change difficulties that are set already.
- **DICE-55.** Setting a difficulty at the same moment as a step on that roll loses neither.
- **DICE-56.** If a difficulty was not saved, the form says so, keeps what was typed, and says what players still see.
- **DICE-57.** *Switching to "Decided at the table":* it counts from the next roll. Difficulties waiting for a next roll are dropped. Older rolls keep and show theirs, and nobody can change them while this rule counts. The server refuses to set one.
- **DICE-58.** *Switching back:* a roll that was made at the table keeps "Net score" and never gets a difficulty. Rolls made with a difficulty rule can be changed again. [Open: DICE-Q9]

## 10. No double rolls, no lost steps

This section is about table rolls, their steps, and also Rouse checks and Remorse rolls, because those change the sheet.

- **DICE-59.** The browser gives each press of a roll, bonus dice, reroll, Rouse or Remorse button its own key, which cannot be guessed. The key goes with the request.
- **DICE-60.** The server carries out one key at most once. If the same key arrives again, the server draws nothing, marks nothing and returns the result it already has. This also holds when both arrive at the same moment.
- **DICE-61.** A key counts only for the user who sent it. For anyone else it is unknown.
- **DICE-62.** The app never sends a roll or step again by itself. While it waits, the button stays busy. After 10 seconds a message says that we still wait. If the connection fails, or after 30 seconds, the page says that no answer came.
- **DICE-63.** Then every button that rolls or marks something for this character is locked on that page, except "Check for the result". The check sends only the key. It has three outcomes:

| Outcome | What happens |
| --- | --- |
| The server has carried it out | The page shows that roll in its newest state, and unlocks |
| It never arrived | The page says that nothing was rolled and nothing marked, and unlocks. The picks are kept |
| The check itself gets no answer | The page stays locked. The check can be pressed again |

- **DICE-64.** When the server answers "never arrived", it also closes that key. If the lost request arrives later, it is refused. The server remembers closed keys for at least 24 hours.
- **DICE-65.** If the server refuses a request, nothing was rolled and nothing marked. The page says so, keeps the picks and offers Try again. Trying again uses a new key.
- **DICE-66.** Each step names the state of the roll it was based on. If the roll has had another step since then, for example in another window, the server refuses the step, marks nothing, and the page shows the newest state. Of two different steps sent at the same moment on the same state, exactly one counts.
- **DICE-67.** Two rolls for the same character at the same moment with different keys are two rolls. The later one closes the earlier one, and only the earlier one takes over a difficulty for the next roll.
- **DICE-68.** Offline, Roll and the steps are disabled. Nothing is queued to be sent later.
- **DICE-69.** Without the live connection, rolling still works, and DICE-29 decides the values.

## 11. The stored roll and the log

- **DICE-70.** A stored roll contains:

| Part | Content |
| --- | --- |
| Who | Chronicle, character with its name at the time, the user who rolled, and whether that was the Storyteller |
| When | Time of the roll, time of the last change |
| Pool | Each part in order: kind, name and dice at the time of the roll. The modifier. The final pool. Hunger at the time of the roll |
| Weapon | None, or its name, number and kind of damage at the time of the roll |
| Rules | Each of the five homebrew rules, on or off |
| Dice | For each die: position, kind, start or bonus, which die offered it, every face it has shown in order, whether its bonus die waits |
| Steps | Each step in order with its time and key: bonus dice, or a reroll with the dice picked |
| Difficulty | The difficulty rule of the chronicle at the time. Then none, or the number and whether it is hidden |

- **DICE-71.** Results are always worked out from these parts, with the rules of that roll. Later changes to the sheet, the homebrew list or the chronicle's rules change no part of a stored roll.
- **DICE-72.** Nobody can delete a single roll, or change its dice, pool, rules or time. Only two things change it: steps while it is open, and a difficulty. What happens to names and rolls when a user or chronicle goes is in `permissions.md`.
- **DICE-73.** The log shows the table rolls of the chronicle, newest first by the time of the roll. Everyone in the chronicle can read it, outsiders cannot.
- **DICE-74.** An entry shows the character, the result in the reader's words, what made the pool, the difficulty as the reader may see it, all dice, the roller, the time, the rules, the number of bonus dice and Willpower spent, and skulls in brackets if section 7 of `../dice-rules.md` asks for them.
- **DICE-75.** A new roll, a step and a changed difficulty appear for everyone who has the log or dashboard open within 5 seconds, without reloading. A step changes its entry, which keeps its place and time.
- **DICE-76.** A new entry carries "New". An entry whose shown content changed carries "Changed". Entries that arrive do not move the focus or the scroll position. If the reader is further down, "1 new roll" offers to show it.
- **DICE-77.** When the live connection stops, the log says "Not live" with the time of the last update. When it is back, everything that was missed appears, once and in the right place.
- **DICE-78.** The log first loads at least the 20 newest rolls. "Show older rolls" loads more until the first roll. No roll is skipped or shown twice.
- **DICE-79.** Every Rouse check (Heal and CHAR-82) and the Remorse roll show their dice on the sheet and stand in the log (CHAR-33). They have no difficulty, bonus dice or Willpower rerolls. The second die of a Rouse check (R5 to R9) is part of the same check. They do not close an open roll, and do not use up a difficulty for the next roll. A stored one holds its kind, the faces, the time, who rolled, and what changed. Only the character's player and the Storyteller get these entries. Other players receive nothing, not even that there was one.

### Sessions, if time allows (DoD-28)

- **DICE-110.** The Storyteller starts a session with "Start session" on the dashboard or in the log, and ends it with "End session". It can have a name. Without one it is "Session" with its number in the chronicle. A number is never used again.
- **DICE-111.** At most one session runs in a chronicle. It also ends when the chronicle is archived. One with no table roll for 12 hours counts as ended at its last table roll, or at its start if it had none. Rouse checks and Remorse rolls do not count here, because an end time that fits no visible roll would give them away to other players.
- **DICE-112.** The log shows the rolls made during a session together, under its name and date. Rolls outside a session stand under their day, in the reader's time zone (ARCH-12). The server's order decides which rolls belong to a session. The order of the log and the rolls themselves do not change (DICE-72).
- **DICE-113.** Nothing depends on a session: rolls, XP and trackers work the same without one.
- **DICE-114.** Everyone in the chronicle sees that a session started or ended within 5 seconds.
- **DICE-115.** The Storyteller can rename a session, or delete it. Deleting asks first, removes its recap, and its rolls stay in the log under their day.
- **DICE-116.** Each session can have one recap, written by the Storyteller and saved with a button. "Players can read it" starts unticked. While it is unticked, no player learns that a recap exists. A shared recap stands under the heading of its session, for everyone in the chronicle, also for those who join later.
- **DICE-117.** When the tick is taken away, the recap disappears from the players' log within 5 seconds, without a message. A later request for it gets "Not found". An old version of a recap is refused as in ARCH-43.

### How a result reads

- **DICE-80.** In order: result word, net score, flags, margin, then the counts, the sum in words, and the dice. Hunger dice come first and bonus dice last.
- **DICE-81.** The counts are successes, fails, skulls and crits, as defined in section 1 of `../dice-rules.md`. In homebrew, the dice N10 N7 N6 N3 N1 read "3 successes, 1 fail, 1 skull, 1 crit".
- **DICE-82.** The sum in words appears when a pair adds or a skull takes away points, as in "3 successes + 2 for 1 pair of crits − 1 skull = 4". Its skull number is the one in brackets, if there are brackets. Its end is always the net score.
- **DICE-83.** A die that was rerolled is marked "Reroll", a bonus die "Bonus". A bonus die that was rerolled is marked "Reroll" only.
- **DICE-84.** Every die has a text name with its kind and its face, such as "Hunger die, skull". Results differ by word, icon and frame, not only by colour (DoD-19).
- **DICE-85.** No result changes a tracker, sheet or other roll. Flags only inform.

## 12. Dice rules of a chronicle

- **DICE-86.** A new chronicle has all five homebrew rules on, unless the Storyteller picks default V5 while creating it.
- **DICE-87.** Only the Storyteller switches rules, for one chronicle at a time: each of the five alone on the rules page, or all at once with "Homebrew dice" or "Default V5 dice" on the chronicle page. The server refuses anyone else.
- **DICE-88.** Choosing "Default V5 dice" turns all five off. Choosing "Homebrew dice" turns all five on, also if some were off before. [Open: DICE-Q8] A chronicle with one to four rules on shows as "Homebrew dice", with the number of rules that are off.
- **DICE-89.** Changing the rules asks first. The five settings are saved together, or none. If saving failed, the ticks stay, and the page says which rules still count.
- **DICE-90.** A change counts from the next roll. The server's order decides: a roll that the server carried out before the change has the old rules.
- **DICE-91.** A roll keeps its rules for all its later steps and results. Bonus dice that wait can still be rolled, and rerolls follow the old rules, until the next roll closes it. [Open: DICE-Q5]
- **DICE-92.** Each change that was saved puts one line in the log with the time. It names the new state: "homebrew dice", "default V5 dice", or each rule that was switched and whether it is on or off now. Saving without a change puts no line.
- **DICE-93.** Each entry names its own rules as "homebrew dice", "default V5 dice", or "homebrew dice" with the names of the rules that were off.
- **DICE-94.** Everyone can read the rules, also a visitor without an account. The link in a chronicle shows the rules as they are there, with "Off at this table" beside each rule that is off and what counts in its place. From the tray, all five show as on.
- **DICE-95.** A player who has the roll panel open sees the new rules named there within 5 seconds, or at the latest with the result.

## 13. Open questions

| Id | Question | Counts for now | Used in |
| --- | --- | --- | --- |
| DICE-Q3 | Two 10s wait and the player rolls one bonus die. Which 10 did it belong to? It matters if one of them is rerolled later | The earliest one in the roll | Dice rules 6, H28, H29 |
| DICE-Q4 | A net score of 0 fails under every difficulty. Do players read "Failure"? (Below 0 is decided: always bestial.) | Hidden: no, only the net score. At the table: yes with "Skulls subtract" on, no with it off. "Bestial if it fails" shows only at the table, not for a hidden difficulty | Dice rules 12, A2, A9, A10, A12, A18 |
| DICE-Q5 | Bonus dice still wait when the Storyteller switches the rules. Can they be rolled? | Yes, under the old rules, until the next roll | DICE-91, H30 |
| DICE-Q6 | What are the smallest and largest numbers? | The table in DICE-15 | DICE-15 to DICE-18 |
| DICE-Q7 | Which rules does a practice roll use when the character is in no chronicle? | All five homebrew rules | DICE-2 |
| DICE-Q8 | Does choosing "Homebrew dice" turn single rules on again? | Yes, all five | DICE-88 |
| DICE-Q9 | Can a roll that was made without a difficulty in the app get one after the chronicle switches back? | No | DICE-58 |
| DICE-Q10 | How does a player get back to the open roll after closing the panel? | "Continue this roll" on its entry in the log | DICE-33 |
