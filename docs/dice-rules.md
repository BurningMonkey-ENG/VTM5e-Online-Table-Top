# Dice rules

Every rule of the dice, with numbered cases. Each case needs a test with the same id (DoD-1). What the app does around the dice is in `spec/dice.md`.

- The 72 base cases are P1 to P12, S1 to S7, T1 to T8, B1 to B8, W1 to W9, R1 to R4, M1 to M4, D1 to D5, V1 to V7 and E1 to E8.
- Cases H1 to H46 cover the homebrew rules for scoring dice when they are switched off, and cases where bonus dice and Willpower meet.
- Cases A1 to A20 cover what a player and the Storyteller read.
- Cases F1 to F11 cover a tracker that is full of damage.
- Cases R5 to R9 cover the second die of a Rouse check.
- Cases K1 to K12 cover weapons, and G1 to G8 modifiers for a scene. The G cases count only if that feature is built.

A mark such as [Open: DICE-Q3] means that the owner has not decided yet. The text beside it is the recommended answer and counts for now. All of them are listed at the end of `spec/dice.md`.

## 1. Terms

In every table, **N** is a normal die and **H** is a hunger die, so "N10 H1" means a normal 10 and a hunger 1. "H1" as a case id only stands in the first column.

| Term | Meaning |
| --- | --- |
| Pool | The number of dice at the start of a roll. Never below 1 |
| Hunger die | A red die. The pool has as many as the Hunger, but never more than the pool |
| Normal die | Every other die |
| Success | A die that shows 6 to 10. A crit is also a success |
| Crit (count) | A die that shows 10 |
| Skull | A die that shows 1. With "Skulls subtract" off, only a hunger die that shows 1 |
| Fail (count) | A die that shows 2 to 5. With "Skulls subtract" off, also a normal die that shows 1 |
| Pair | Two dice that show 10, of any kind. Three 10s are one pair, four are two |
| Rerolled skull | A 1 that a normal die showed before it was rerolled |
| Net score | The number that is compared with the difficulty. Section 5 |
| Difficulty | A whole number of at least 1, or none |
| Passed, failed | Section 5 |
| Clean crit, messy crit, bestial | Flags. They only inform and trigger nothing. A roll can have a crit flag and bestial at the same time |
| Bonus die | A die added to a roll because a 10 offered it |
| Waiting | A bonus die that is offered and not rolled yet |
| Reroll | 1 Willpower spent to roll 1 to 3 normal dice again |

### Dice faces

| Roll | Normal die | Hunger die (red) |
| --- | --- | --- |
| 1 | Skull | Skull |
| 2 to 5 | Blank | Blank |
| 6 to 9 | Ankh | Ankh |
| 10 | Ankh crit | Ankh crit with fangs |

With "Skulls subtract" off, and so in default V5, a 1 on a normal die shows blank, because it has no effect.

## 2. The five homebrew rules

Each rule is on or off, separately. All five on is "homebrew". All five off is "default V5". A roll keeps the rules it was made with, also for its later steps.

| Rule | Short name | On | Off |
| --- | --- | --- | --- |
| Skulls subtract | Skulls | Each skull on the dice and each rerolled skull takes 1 off the net score. A net score below 0 is bestial. A hunger 1 does not make a roll bestial by itself | A 1 takes nothing off, also when it is rerolled. A failed roll is bestial when a hunger die shows 1 |
| 10s give bonus dice | Bonus | Each 10 offers one bonus die of the same kind | Nothing is offered |
| Willpower as often as you like | Willpower | No limit on rerolls for each roll | One reroll for each roll |
| Normal 10s keep a crit clean | Clean | A crit is clean when at least two normal dice show 10. Otherwise it is messy | A crit is messy when at least one hunger die shows 10. Otherwise it is clean |
| Full trackers take no dice | Full | A tracker full of damage changes no roll | A tracker full of damage takes 2 dice, as section 3 says |

The first four change how dice are rolled and scored. The fifth only changes the pool, so it never touches a result by itself, and it does nothing in the dice tray.

The undamaged Willpower on the sheet limits rerolls under both settings (section 7).

Unless a table names other rules:

- P, S, T, B, W and D cases use homebrew.
- V cases use default V5.
- E cases say which rules they are about. Without a name, they hold for every set of rules.
- R and M cases do not depend on these rules.
- F cases say which rule they are about.

## 3. Building a pool from the sheet

A roll needs an attribute, or a merit or background. Flaws cannot be rolled. The pool is the sum of these parts:

1. The dots of the attribute, if one is picked.
2. The dots of at most one other trait: a skill, a Discipline, a merit or a background. An attribute can also be rolled without one. Only a merit or background can be rolled without an attribute.
3. The Blood Potency bonus, if the other trait is a Discipline: 0 at Blood Potency 0 and 1, 1 at 2 and 3, 2 at 4 and 5, 3 at 6 and 7, 4 at 8 and 9, 5 at 10.
4. 1 die if the specialty is ticked and the picked skill has one. Never more than 1.
5. The dice of every ticked merit, background and flaw, from −5 to +5 each. An entry that is rolled for its dots does not add its dice as well.
6. −2 dice when a tracker is full of damage, only with "Full trackers take no dice" off, and so in default V5. See below.
7. The modifier.

If the sum is below 1, the pool is 1 (E6).

The example character has Dexterity 3, Stealth 2 with the specialty Crowds, Brawl 0, a merit with 1 dot set to +2 dice, a flaw set to −1 die, a background with no dice, and Haven 3. In P12, a second merit is set to +1 die.

| Case | Picked | Dice | Rule |
| --- | --- | --- | --- |
| P1 | Dexterity and Stealth | 5 | An attribute plus an optional skill |
| P2 | P1 with the merit | 7 | A ticked entry adds the dice set for it |
| P3 | P2 with the flaw | 6 | Dice below 0 are taken away |
| P4 | P1 with the background | 5 | An entry with no dice leaves the pool alone |
| P5 | P2 with a modifier of −2 | 5 | The modifier adds or takes away dice |
| P6 | P1 with the specialty | 6 | A ticked specialty adds 1 die, however many the skill has |
| P7 | Dexterity and Brawl, with the specialty ticked | 3 | A skill without a specialty adds nothing for it |
| P8 | Dexterity and Auspex 2, at Blood Potency 1 | 5 | A Discipline takes the place of the skill |
| P9 | P8 at Blood Potency 2 | 6 | Blood Potency adds its Discipline bonus |
| P10 | Haven 3, with and without Dexterity | 6 and 3 | A merit or background can take the place of the skill, or be rolled alone |
| P11 | Dexterity and the merit, which has 1 dot | 4 | The merit rolled for its dots does not add its dice as well |
| P12 | P1 with two merits, +2 dice and +1 die | 8 | Every ticked entry counts, and their dice add up |

### A tracker full of damage

A tracker is full when every one of its boxes has damage, superficial or aggravated. With "Full trackers take no dice" on, nothing happens. With it off, the app takes 2 dice by itself:

- Health is full: rolls with Strength, Dexterity or Stamina.
- Willpower is full: rolls with any of the other six attributes.

A roll has at most one attribute, so it never loses more than 2 dice this way. A merit or background that is rolled without an attribute loses none. The table can correct a case that does not fit with the modifier. Rouse checks and Remorse rolls lose nothing.

Reference: V5 core rulebook, pages 127, 158 and 218.

The character has Dexterity 3, Stealth 2, Manipulation 2, Haven 3, 5 Health boxes and 4 Willpower boxes. Damage not named is none. In F1 to F9 the rule is off. The other four rules do not matter here.

| Case | Damage | Picked | Dice | What it checks |
| --- | --- | --- | --- | --- |
| F1 | Health 5 superficial | Dexterity and Stealth | 3 | Full Health takes 2 dice from a physical roll |
| F2 | Health 3 superficial, 2 aggravated | Dexterity and Stealth | 3 | Both kinds of damage fill the tracker |
| F3 | Health 4 superficial | Dexterity and Stealth | 5 | One empty box is enough to lose nothing |
| F4 | Health 5 superficial | Manipulation and Stealth | 4 | Health does not touch a social roll |
| F5 | Willpower 4 superficial | Manipulation and Stealth | 2 | Full Willpower takes 2 dice from a social or mental roll |
| F6 | Willpower 4 superficial | Dexterity and Stealth | 5 | Willpower does not touch a physical roll |
| F7 | Both full | Dexterity and Stealth | 3 | Never more than 2 dice |
| F8 | Both full | Haven alone | 3 | No attribute, nothing lost |
| F9 | Health 5 superficial | Dexterity and Stealth, modifier −4 | 1 | The pool stays at least 1 |
| F10 | Health 5 superficial, rule on | Dexterity and Stealth | 5 | Homebrew ignores a full tracker |
| F11 | Both full, rule on | Manipulation and Stealth | 4 | Homebrew ignores both |

## 4. Hunger dice

Hunger dice = the smaller of Hunger and pool. Normal dice = pool minus hunger dice. Bonus dice come on top and do not change this split (E4).

## 5. Scoring

**Net score = successes + 2 for each pair − skulls.** With "Skulls subtract" on, skulls are the skulls on the dice plus every rerolled skull. With it off, nothing is subtracted.

**Passed or failed:**

- With a difficulty, the roll passes when the net score is equal to it or higher. "Passed by" is the net score minus the difficulty. "Failed by" is the difficulty minus the net score.
- Without one, the roll passes when the net score is above 0. There is no "passed by" or "failed by".

**Bestial:**

- "Skulls subtract" on: the net score is below 0. Such a roll always fails, because a difficulty is at least 1.
- "Skulls subtract" off: the roll failed, and at least one hunger die shows 1. Hunger bonus dice count too.

**Minor success:** a roll with a crit misses its difficulty and is not bestial. It is not a plain failure. The Storyteller decides what it is worth. The app names it, shows the crit and how far below the difficulty it is, and decides nothing.

**The result word** is the first that fits: Bestial failure, Minor success, Failure, Messy crit, Clean crit, Success. A bestial roll with a crit shows the crit flag as well. The tables say "Bestial" for short.

The result column names every flag of the roll. A crit without "failed" has passed.

| Case | Dice | Net | Result | What it checks |
| --- | --- | --- | --- | --- |
| S1 | N6 N9 | 2 | Success | 6 and 9 each count once |
| S2 | N2 N5 | 0 | Failure | 2 to 5 never subtract |
| S3 | N7 N8 N1 N1 | 0 | Failure | Skulls cancel successes |
| S4 | N7 N8 N1 N1 N1 | −1 | Bestial | Below 0 is bestial |
| S5 | N7 H1 | 0 | Failure | A hunger skull subtracts 1, like any other |
| S6 | N1 | −1 | Bestial | Bestial needs no hunger die |
| S7 | N10 N10 N1 | 3 | Clean crit | A skull lowers a crit's score |

### The first pair of 10s

A crit needs at least one pair. With "Normal 10s keep a crit clean" on, only the first pair decides whether it is clean or messy. Normal 10s fill that pair before hunger 10s do, so two normal 10s always make it clean. Every later pair only adds points.

| Case | Dice | Net | Result | What it checks |
| --- | --- | --- | --- | --- |
| T1 | N10 | 1 | Success | One 10 is not a pair, so there is no crit flag |
| T2 | N10 N10 | 4 | Clean crit | A pair is worth 4 |
| T3 | N10 H10 | 4 | Messy crit | The pair needs the hunger 10 |
| T4 | H10 H10 | 4 | Messy crit | An all-hunger pair |
| T5 | N10 N10 H10 | 5 | Clean crit | The third 10 is worth 1 |
| T6 | N10 N10 H10 H10 | 8 | Clean crit | The second pair adds points only |
| T7 | N10 H10 H10 | 5 | Messy crit | One normal 10 cannot make the pair clean |
| T8 | N10 N10 N1 N1 N1 N1 N1 | −1 | Bestial, clean crit | Both flags show when skulls take a crit below 0 |

## 6. Bonus dice

With "10s give bonus dice" on:

- Each 10 offers one bonus die of the same kind as the die that shows it. The player chooses whether to roll it.
- A bonus die follows every rule in this file. A 10 on it offers another, without a limit.
- Each die has at most one bonus die waiting. It starts to wait when the die lands on 10. It stops when the bonus die is rolled, or when the die is rerolled.
- A die that lands on 10 again after a reroll offers a new bonus die, also if its earlier one was rolled.
- If several 10s of one kind have a bonus die waiting and the player rolls only one, it is the one of the earliest die in the roll. Dice are in the order they were rolled. [Open: DICE-Q3]

"Declined" means that the bonus die is not rolled. It then keeps waiting.

| Case | Start | Bonus dice | Net | Result | What it checks |
| --- | --- | --- | --- | --- | --- |
| B1 | N10 N7 | Declined | 2 | Success | A bonus die is optional |
| B2 | N10 | N8 | 2 | Success | A bonus success counts |
| B3 | N10 | N1 | 0 | Failure | A bonus skull subtracts |
| B4 | H10 | H4 | 1 | Success | A hunger 10 gives a hunger bonus die |
| B5 | N10 | N10, then declined | 4 | Clean crit | A bonus 10 pairs with the first 10 |
| B6 | N10 | N10, N10, N1 | 4 | Clean crit | The chain continues, then a skull subtracts |
| B7 | N10 N10 N1 | N6, other declined | 4 | Clean crit | Two 10s make two separate offers |
| B8 | N10 H10 | N10, others declined | 5 | Clean crit | A messy crit becomes clean when the final dice hold two normal 10s |

## 7. Willpower rerolls

- One reroll costs 1 Willpower and rolls 1 to 3 different normal dice again. Normal bonus dice can be chosen. Hunger dice never can.
- The new face replaces the old one, even if it is worse, and counts like any face. With "Skulls subtract" on, a rerolled skull still costs 1 as well.
- Rerolls and bonus dice can follow each other in any order.
- From an approved sheet, each reroll marks 1 superficial Willpower damage. Without undamaged Willpower there is no reroll.
- A practice roll marks nothing. It allows as many rerolls as the sheet has undamaged Willpower.
- The dice tray has no sheet, so it has no Willpower limit. With "Willpower as often as you like" off, one reroll for each roll still applies there.
- A refused reroll changes nothing: no die, no net score, no Willpower.

**Skulls in brackets.** With "Skulls subtract" on, and once a skull was rerolled, the skull count shows the skulls on the dice and then, in square brackets, all skulls the roll has had: those on the dice plus each rerolled one. A die that was a skull twice counts twice. The number in brackets is what skulls cost the roll. With the rule off there are no brackets.

In the net column, "2, then 3" is the net score before and after the reroll.

| Case | Before | Reroll | Net | What it checks |
| --- | --- | --- | --- | --- |
| W1 | N10 N2 N2 H7, bonus N3 | N2 N2 N3 become N6 N7 N1 | 2, then 3 | Original and bonus dice reroll together |
| W2 | N7 N1 | N1 becomes N4 | 0, then 0 | A rerolled skull still subtracts 1. The count reads "0 [1] skulls" |
| W3 | N7 N3 | N3 becomes N1 | 1, then 0 | The new face stands even if worse |
| W4 | N10 N4 | N4 becomes N10 | 1, then 4 | A rerolled 10 makes a clean crit and offers a bonus die |
| W5 | N7 H2 | H2 chosen | Stays 1 | Refused: hunger die |
| W6 | H10, bonus H3 | H3 chosen | Stays 1 | Refused: hunger bonus die |
| W7 | N2 N3 N4 N5 | All four chosen | Stays 0 | Refused: more than 3 dice |
| W8 | N7 N1 | N1 becomes N8 | 0, then 1 | The new face of a rerolled skull also counts |
| W9 | N7 N1 | N1 becomes N1 | 0, then −1 | A second skull subtracts again. The count reads "1 [2] skulls" |

## 8. Rouse checks

A Rouse check is one die, and sometimes a second one as described below. It is rolled when a vampire uses the Blood. A 6 or higher keeps the Hunger. Otherwise Hunger goes up by 1. It has no pool, skulls, crits, bonus dice or Willpower rerolls.

| Case | Die | Hunger | What it checks |
| --- | --- | --- | --- |
| R1 | 1 | +1 | A skull does nothing more than any other low face |
| R2 | 5 | +1 | 5 is the highest face that raises Hunger |
| R3 | 6 | Same | 6 is a success |
| R4 | 10 | Same | A 10 does nothing more than any other high face |

**A second die.** For a Discipline power up to the level in the column "Rouse re-roll up to level" (C-38), a check that shows 1 to 5 is rolled once more, and the second face counts. The player says before the check that it is for such a power. [Open: CH19]

| Case | For such a power | Dice | Hunger | What it checks |
| --- | --- | --- | --- | --- |
| R5 | Yes | 3, then 7 | Same | The second face counts |
| R6 | Yes | 3, then 4 | +1 | Two low faces still raise Hunger by only 1 |
| R7 | Yes | 8 | Same | No second die after a success |
| R8 | No | 3 | +1 | Without such a power there is no second die |
| R9 | Yes, but Blood Potency 0 | None | Same | Refused: C-38 allows no second die |

## 9. Remorse rolls

A character with stains rolls Remorse. The pool is one die for each empty Humanity box without a stain, and at least one. Any 6 or higher keeps the Humanity. Otherwise it drops by 1. Either way, the stains go. Skulls, crits, hunger dice, bonus dice and rerolls do not apply.

| Case | Empty boxes left | Dice | Humanity | What it checks |
| --- | --- | --- | --- | --- |
| M1 | 2 | 2, 6 | Same | One success is enough |
| M2 | 2 | 5, 5 | −1 | 5 is not a success |
| M3 | 0 | 7 | Same | There is always one die |
| M4 | 3 | 1, 1, 8 | Same | Skulls do not cancel the success |

## 10. Difficulty and flags

The difficulty can be set before or after the roll. It never changes the dice or the net score. While it is hidden, a player learns that there is one, but not its number or whether the roll passed. Section 12 has the exact words.

| Case | Net | Difficulty | Player sees | Storyteller sees |
| --- | --- | --- | --- | --- |
| D1 | 4 | None | 4 | 4 |
| D2 | 4 | 2, visible | 4, passed by 2 | 4, passed by 2 |
| D3 | 1 | 3, visible | 1, failed by 2, not bestial | The same |
| D4 | 4 | 2, hidden | 4 only | 4, passed by 2 |
| D5 | 4 | 2, set after the roll | The same as D2 | The same as D2 |

## 11. Default V5 and edge cases

All five homebrew rules are off: 1s do not subtract, 10s offer nothing, one reroll for each roll, any hunger 10 in a crit makes it messy, and a full tracker takes 2 dice (F1 to F9).

| Case | Dice | Difficulty | Net | Result |
| --- | --- | --- | --- | --- |
| V1 | N10 | None | 1 | Success, no bonus die offered |
| V2 | N7 N8 N1 | None | 2 | Success, the 1 does not subtract |
| V3 | N3 H1 | None | 0 | Bestial |
| V4 | N7 H1 | 3 | 1 | Failed and bestial |
| V5 | N7 N8 H1 | 1 | 2 | Passed, not bestial |
| V6 | N10 N10 H10 | None | 5 | Messy crit (clean in homebrew, see T5) |
| V7 | N7 N1, then N1 rerolled to N8 | None | 1, then 2 | Success, the 1 never subtracts |

"Homebrew" and "default V5" in this table mean the one rule that is named in brackets.

| Case | Situation | Rule |
| --- | --- | --- |
| E1 | Willpower on the same roll more than once | Homebrew: no limit, and each Willpower rerolls up to 3 normal dice. Default V5: once for each roll (Willpower as often as you like) |
| E2 | A 10 is rerolled after its bonus die was rolled | The bonus die stays |
| E3 | A bonus die is still waiting when Willpower is spent | It can still be rolled afterwards, unless its 10 was rerolled |
| E4 | Hunger is higher than the pool, such as Hunger 4 with 3 dice | All 3 dice are hunger dice |
| E5 | Net score equals the difficulty | The roll passes |
| E6 | Modifiers take the pool to 0 or below | Roll one die |
| E7 | Default V5: a hidden difficulty makes a roll bestial, so the flag would reveal the failure (Skulls subtract) | Only the Storyteller sees that flag until the difficulty is revealed |
| E8 | Homebrew: a die that was already rerolled is chosen again (Willpower as often as you like, Skulls subtract) | It can be rerolled again, and every skull it showed still costs 1 |

## 12. What each reader sees

"Reader" is a player of the chronicle, including the one who rolled, or the Storyteller.

| Situation | Player | Storyteller |
| --- | --- | --- |
| No difficulty | Result word, net score, flags | The same |
| Visible difficulty | The same, plus the difficulty and passed or failed by how much | The same |
| Hidden difficulty | "Difficulty hidden", the net score, "Pass not shown", and a crit flag if there is one | Everything, plus "hidden from players" |
| Decided at the table | The net score, "Compare it with the difficulty", and a crit flag if there is one | The same as the player |

Two results can still show while the pass is unknown:

| Situation | "Skulls subtract" on | "Skulls subtract" off |
| --- | --- | --- |
| Hidden | Below 0 the player reads "Bestial failure" in place of "Net score" and "Pass not shown". At 0 the player still reads only the net score | The player never gets Failure, bestial or "Bestial if it fails", whatever the net score is. If the roll is bestial, the Storyteller also reads "Only you see bestial" |
| At the table | Below 0 everyone reads "Bestial failure". At 0 everyone reads "Failure" | Everyone reads only the net score, also at 0. If a hunger die shows 1, "Bestial if it fails" stands beside it. [Open: DICE-Q4] |

A crit flag never depends on the difficulty, so it reveals nothing.

"All on" and "all off" name the homebrew rules.

| Case | Rules | Dice | Difficulty | Net | Player sees | Storyteller sees |
| --- | --- | --- | --- | --- | --- | --- |
| A1 | All on | N6 N7 N8 N9 | At the table | 4 | Net score | The same |
| A2 | All on | N3 | At the table | 0 | Failure | The same |
| A3 | All on | N7 H1 H1 | At the table | −1 | Bestial | The same |
| A4 | All on | N10 H10 | At the table | 4 | Net score, messy crit | The same |
| A5 | All on | N7 N8 H1 | At the table | 1 | Net score | The same |
| A6 | All on | N10 N10 N1 N1 N1 N1 N1 | At the table | −1 | Bestial, clean crit | The same |
| A7 | All off | N7 H1 | At the table | 1 | Net score, bestial if it fails | The same |
| A8 | All off | N7 N1 | At the table | 1 | Net score | The same |
| A9 | All off | N3 | At the table | 0 | Net score | The same |
| A10 | Only Skulls off | N3 H1 | At the table | 0 | Net score, bestial if it fails | The same |
| A11 | All on | N7 N8 N1 | 2, hidden | 1 | Net score | Failure, failed by 1 |
| A12 | All on | N3 | 2, hidden | 0 | Net score | Failure, failed by 2 |
| A13 | All on | N1 | 2, hidden | −1 | Bestial | Bestial, failed by 3 |
| A14 | All on | N10 N10 | 5, hidden | 4 | Net score, clean crit | Minor success, clean crit, 1 below |
| A15 | All on | N10 N10 | 5, visible | 4 | Minor success, clean crit, 1 below | The same |
| A16 | All off | N7 H1 | 3, hidden | 1 | Net score | Bestial, failed by 2, only you see bestial |
| A17 | All off | N7 H1 | 1, hidden | 1 | Net score | Success, passed by 0 |
| A18 | All off | N3 H1 | 1, hidden | 0 | Net score | Bestial, failed by 1, only you see bestial |
| A19 | All off | N7 H1 | 3, visible after it was hidden (A16) | 1 | Bestial, failed by 2 | The same |
| A20 | All on | N10 N10 N1 N1 N1 N1 | At the table | 0 | Failure, clean crit | The same |

A16 and A17 have the same dice. What the player receives must be the same in both.

## 13. Switched rules, case by case

The rules column names what is off. Every other homebrew rule is on. Short names are in section 2. "Waiting" is the number of bonus dice waiting at the end.

### One rule off

| Case | Off | Start | Then | Difficulty | Net | Result | Waiting |
| --- | --- | --- | --- | --- | --- | --- | --- |
| H1 | Skulls | N7 N8 N1 | | None | 2 | Success | 0 |
| H2 | Skulls | N7 H1 | | None | 1 | Success | 0 |
| H3 | Skulls | N3 H1 | | None | 0 | Bestial | 0 |
| H4 | Skulls | N2 N1 | | None | 0 | Failure | 0 |
| H5 | Skulls | N7 H1 | | 2 | 1 | Bestial, failed by 1 | 0 |
| H6 | Skulls | N10 | bonus N1 | None | 1 | Success | 0 |
| H7 | Skulls | H10 | bonus H1 | 3 | 1 | Bestial, failed by 2 | 0 |
| H8 | Skulls | N7 N1 | reroll N1 to N4 | None | 1 | Success | 0 |
| H9 | Skulls | N10 N10 H1 | | 5 | 4 | Bestial, clean crit, failed by 1 | 2 |
| H10 | Bonus | N10 | | None | 1 | Success | 0 |
| H11 | Bonus | N10 N10 N1 | | None | 3 | Clean crit | 0 |
| H12 | Bonus | N10 N4 | reroll N4 to N10 | None | 4 | Clean crit | 0 |
| H13 | Willpower | N7 N1 | reroll N1 to N8; reroll N8 refused | None | 1 | Success | 0 |
| H14 | Willpower | N10 N4 | reroll N4 to N10; bonus N1; reroll N1 refused | None | 3 | Clean crit | 1 |
| H15 | Clean | N10 N10 H10 | | None | 5 | Messy crit | 3 |
| H16 | Clean | N10 N10 | | None | 4 | Clean crit | 2 |
| H17 | Clean | N10 H10 | bonus N10 | None | 5 | Messy crit | 2 |

- H4: a normal 1 never makes a roll bestial.
- H7: a hunger bonus die that shows 1 makes a failed roll bestial.
- H8: the skull count shows no brackets.
- H14: bonus dice can still be rolled after the only reroll.
- H17: compare B8, where the same dice are a clean crit.

### Rules that touch each other

| Case | Off | Start | Then | Difficulty | Net | Result | Waiting |
| --- | --- | --- | --- | --- | --- | --- | --- |
| H18 | Skulls, Bonus | N10 H1 | | 2 | 1 | Bestial, failed by 1 | 0 |
| H19 | Skulls, Willpower | N7 N1 H1 | reroll N1 to N8; reroll N8 refused | 3 | 2 | Bestial, failed by 1 | 0 |
| H20 | Skulls, Clean | N10 N10 H10 H1 | | 6 | 5 | Bestial, messy crit, failed by 1 | 3 |
| H21 | Bonus, Willpower | N10 N4 | reroll N4 to N10; reroll N10 refused | None | 4 | Clean crit | 0 |
| H22 | Bonus, Clean | N10 N10 H10 H1 H1 H1 H1 H1 H1 | | None | −1 | Bestial, messy crit | 0 |
| H23 | Willpower, Clean | N10 N3 H10 | reroll N3 to N10 | None | 5 | Messy crit | 3 |

### Bonus dice, rerolls and a change of rules

| Case | Off | Start | Then | Difficulty | Net | Result | Waiting |
| --- | --- | --- | --- | --- | --- | --- | --- |
| H24 | None | N10 | bonus N6; reroll N10 to N10 | None | 2 | Success | 1 |
| H25 | None | N10 | reroll N10 to N10 | None | 1 | Success | 1 |
| H26 | None | N10 | reroll N10 to N4 | None | 0 | Failure | 0 |
| H27 | None | N10 | bonus N8; reroll N10 to N4 | None | 1 | Success | 0 |
| H28 | None | N10 N10 | bonus N7; reroll first N10 to N3 | None | 2 | Success | 1 |
| H29 | None | N10 N10 | bonus N7; reroll second N10 to N3 | None | 2 | Success | 0 |
| H30 | None | N10 N10 H10 | rules switched to all off; bonus H1 | None | 4 | Clean crit | 2 |

- H24: the new 10 offers a new bonus die. H25 shows that an unused bonus die is not counted twice. H27 gives E2 its numbers.
- H28 and H29 depend on DICE-Q3: the bonus die that was rolled belongs to the first N10.
- H30: the chronicle switches the rules between the two steps. The roll keeps its own. [Open: DICE-Q5]

### All sixteen sets of the scoring rules

"Full trackers take no dice" is left out here, because it does not change scoring.

One roll under every set: N10 N10 H10 N1 H1, difficulty 6, nothing rerolled, no bonus dice rolled. "Second reroll" says whether a second Willpower may be spent. No case is bestial while skulls subtract, because the net score is not below 0.

| Case | Off | Net | Result | Waiting | Second reroll |
| --- | --- | --- | --- | --- | --- |
| H31 | None | 3 | Minor success, clean crit, 3 below | 3 | Yes |
| H32 | Skulls | 5 | Bestial, clean crit, failed by 1 | 3 | Yes |
| H33 | Bonus | 3 | Minor success, clean crit, 3 below | 0 | Yes |
| H34 | Willpower | 3 | Minor success, clean crit, 3 below | 3 | No |
| H35 | Clean | 3 | Minor success, messy crit, 3 below | 3 | Yes |
| H36 | Skulls, Bonus | 5 | Bestial, clean crit, failed by 1 | 0 | Yes |
| H37 | Skulls, Willpower | 5 | Bestial, clean crit, failed by 1 | 3 | No |
| H38 | Skulls, Clean | 5 | Bestial, messy crit, failed by 1 | 3 | Yes |
| H39 | Bonus, Willpower | 3 | Minor success, clean crit, 3 below | 0 | No |
| H40 | Bonus, Clean | 3 | Minor success, messy crit, 3 below | 0 | Yes |
| H41 | Willpower, Clean | 3 | Minor success, messy crit, 3 below | 3 | No |
| H42 | Skulls, Bonus, Willpower | 5 | Bestial, clean crit, failed by 1 | 0 | No |
| H43 | Skulls, Bonus, Clean | 5 | Bestial, messy crit, failed by 1 | 0 | Yes |
| H44 | Skulls, Willpower, Clean | 5 | Bestial, messy crit, failed by 1 | 3 | No |
| H45 | Bonus, Willpower, Clean | 3 | Minor success, messy crit, 3 below | 0 | No |
| H46 | Skulls, Bonus, Willpower, Clean | 5 | Bestial, messy crit, failed by 1 | 0 | No |

H46 is default V5: the test runs V1 to V7 with the rules switched off one by one, and gets the same results as with "default V5" chosen.

## 14. Weapons

A weapon never changes the dice. Its damage number is added to how far a passed roll is above the difficulty: **damage = net score − difficulty + number of the weapon.** Without a passed roll there is no damage number. The app only shows it. It never marks damage on a sheet, never halves it and knows no armour. Superficial or aggravated is a word on the weapon, and the table applies it.

All homebrew rules are on. "Names the weapon" means that the entry shows "Pistol +2" and no total.

| Case | Dice | Difficulty | Weapon | Player sees | Storyteller sees | What it checks |
| --- | --- | --- | --- | --- | --- | --- |
| K1 | N6 N7 N8 N9 | 2, visible | +2 | Damage 4 | The same | 2 above and 2 for the weapon |
| K2 | N6 N7 | 2, visible | +1 | Damage 1 | The same | Exactly the difficulty also passes |
| K3 | N6 N7 | 3, visible | +3 | Names the weapon | The same | A failed roll does no damage |
| K4 | N10 N10 | 5, visible | +2 | Minor success, names the weapon | The same | The Storyteller decides what a minor success is worth |
| K5 | N6 N7 N8 N9 | 2, hidden | +2 | Names the weapon | Damage 4 | The total would give the difficulty away |
| K6 | N6 | 2, hidden | +2 | Names the weapon | Names the weapon | The player reads the same words as in K5 |
| K7 | N6 N7 N8 | At the table | +2 | Names the weapon, "Add it to how far you beat the difficulty" | The same | The app does not know the difficulty |
| K8 | N6 N7 N8 | None, then 1, visible | +2 | First names the weapon, then Damage 4 | The same | A difficulty that comes later adds the total |
| K9 | N10 N6, then bonus N7 | 2, visible | +1 | First Damage 1, then Damage 2 | The same | The total follows bonus dice and rerolls |
| K10 | N6 N7 N8 | 1, visible | Without a number | Names the weapon without a number | The same | No number is never read as 0 |
| K11 | N6 N7 N8 | 1, visible | +0 | Damage 2 | The same | 0 is a number |
| K12 | N10 N10 | 1, visible | +2 | Damage 5 | The same | The 2 for a pair counts in the net score, so also here |

The owner confirmed this sum on 28 December 2026.

## 15. Modifiers for a scene, if time allows

A modifier for a scene has dice from −10 to +10, not 0, and says which rolls it counts in: every roll, physical, social or mental ones, or only when ticked. Physical, social and mental follow the attribute, as in section 3. It is a part of the pool like any other, and the pool stays at least 1. Rouse checks and Remorse rolls ignore it.

The character has Dexterity 3, Stealth 2, Manipulation 2 and Haven 3.

| Case | For the scene | Picked | Dice | What it checks |
| --- | --- | --- | --- | --- |
| G1 | −1, every roll | Dexterity and Stealth | 4 | It counts by itself |
| G2 | +2, physical | Dexterity and Stealth | 7 | Dexterity makes it physical |
| G3 | +2, physical | Manipulation and Stealth | 4 | Not a physical roll |
| G4 | +2, physical | Haven alone | 3 | Without an attribute, only "every roll" counts |
| G5 | +2, only when ticked; not ticked | Dexterity and Stealth | 5 | It never counts by itself |
| G6 | −1, every roll; unticked for this roll | Dexterity and Stealth | 5 | One roll can leave it out |
| G7 | −10, every roll | Dexterity and Stealth | 1 | Smallest pool |
| G8 | +1 and −2, both every roll | Dexterity and Stealth | 4 | Several add up |
