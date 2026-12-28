# Character rules

The numbers of the game for characters. [spec/characters.md](spec/characters.md) says how people use them. Dice cases are in [dice-rules.md](dice-rules.md).

The official V5 creation rules apply, with two changes: homebrew merits are allowed, and Discipline dots can also be spread as 1, 1 and 1.

**How to read this file**

- Every limit has an id, C-1 and up. Test cases have ids C-T1 and up. The browser and the server run the same cases and must give the same answer.
- *Free dots* cost nothing. *XP available* is what a new character can spend. *XP needed* is what the dots above the free ones cost.
- "Refused" means that the browser does not offer it, and that the server refuses a direct request and keeps the last saved value.
- "[Open: ...]" marks a rule that the owner has not settled. The text beside it counts until then. All open points are listed in [spec/characters.md](spec/characters.md#open-questions).
- Every number is a whole number.

## 1. Origin

**C-1. Clan.** One of the 16 in [section 10](#clans-and-their-disciplines).

**C-2. Age and generation.** Only these pairs exist:

| Age | Generation | Blood Potency | Starting XP | Other |
| --- | --- | --- | --- | --- |
| Childer | 14th, 15th or 16th | 0 | 0 | |
| Childer | 12th or 13th | 1 | 0 | |
| Neonate | 12th or 13th | 1 | 15 | |
| Ancilla | 10th or 11th | 2 | 35 | 2 more free merit dots, 2 more free flaw dots, 1 less Humanity |

**C-3. Thin-bloods** are childer of the 14th, 15th or 16th generation, with Blood Potency 0.

**C-4. Predator type.** One of the 14 in the tables below. A Ventrue cannot be a Bagger or a Farmer. A thin-blood can have a predator type, or none. Everyone else needs one before sending.

**C-5. What a predator type gives.** Its free dots count on top of all others.

| Type | 1 free dot in one of | Free merit and background dots | Free flaw dots | Other |
| --- | --- | --- | --- | --- |
| Alleycat | Celerity, Potence | 3 | 0 | Humanity −1 |
| Bagger | Blood Sorcery, Oblivion, Obfuscate | 3 | 2 | |
| Blood Leech | Celerity, Protean | 0 | 4 | Humanity −1, Blood Potency +1 |
| Cleaver | Animalism, Dominate | 2 | 1 | |
| Consensualist | Auspex, Fortitude | 0 | 2 | Humanity +1 |
| Extortionist | Dominate, Potence | 3 | 2 | |
| Farmer | Animalism, Protean | 0 | 2 | Humanity +1 |
| Graverobber | Fortitude, Oblivion | 4 | 2 | |
| Grim Reaper | Auspex, Oblivion | 1 | 1 | Humanity +1 |
| Osiris | Blood Sorcery, Presence | 3 | 2 | |
| Sandman | Auspex, Obfuscate | 1 | 0 | |
| Scene Queen | Dominate, Potence | 2 | 1 | |
| Siren | Fortitude, Presence | 2 | 1 | |
| Trapdoor | Obfuscate, Protean | 2 | 1 | |

| Type | What the dots are for | Specialty in one of |
| --- | --- | --- |
| Alleycat | Contacts (criminal) 3 | Intimidation, Brawl |
| Bagger | Iron Gullet 3, and the flaw Enemy 2 | Larceny, Streetwise |
| Blood Leech | The flaws Dark Secret (diablerist) 2 or Shunned 2, and Prey Exclusion 2 | Brawl, Stealth |
| Cleaver | Herd 2, and the flaw Dark Secret 1 | Persuasion, Subterfuge |
| Consensualist | The flaws Dark Secret 1 and Prey Exclusion 1 | Medicine, Persuasion |
| Extortionist | 3 dots between Contacts and Resources, and the flaw Enemy 2 | Intimidation, Larceny |
| Farmer | The flaw Farmer 2 | Animal Ken, Survival |
| Graverobber | Iron Gullet 3 and Haven 1, and the flaw Obvious Predator 2 | Occult, Medicine |
| Grim Reaper | Allies or Influence (medical) 1, and the flaw Prey Exclusion 1 | Awareness, Larceny |
| Osiris | 3 dots between Fame and Herd, and 2 flaw dots between Enemy and mythic flaws | Occult, Performance |
| Sandman | Resources 1 | Medicine, Stealth |
| Scene Queen | Fame 1 and Contacts 1, and the flaw Disliked or Prey Exclusion 1 | Etiquette, Leadership, Streetwise |
| Siren | Beautiful 2, and the flaw Enemy 1 | Persuasion, Subterfuge |
| Trapdoor | Haven 1 and one more dot of Haven, Herd or Retainers, and the flaw Creepy or Haunted 1 | Persuasion, Stealth |

The app shows what the dots are for. It counts only the sum and does not check that they went to these entries (C-51). Prey Exclusion has 1 dot, so "Prey Exclusion 2" means two of them, for two groups.

**C-6. Predator types and restricted Disciplines.**

- Blood Sorcery comes from a predator type only for Banu Haqim and Tremere.
- Oblivion comes from Bagger only for Hecata. From Graverobber and Grim Reaper it is open to every clan.
- A thin-blood gets everything from a predator type except the Discipline dot. [Open: CH2]

**C-7. Humanity at the start** is 7, minus 1 for an ancilla, plus or minus what the predator type says. The result is from 5 to 8.

**C-8. Blood Potency at the start** is the number in C-2, plus 1 for a Blood Leech. From the 14th generation on it stays 0, also for a Blood Leech. [Open: CH3]

**C-9. XP from earlier play** is 0 to 500. It is everything that a character earned in play before it came to this chronicle, spent or not. It opens the choices in C-15 and C-21. All other rules for clan, generation, age and predator type stay.

**C-10. XP available** is the starting XP of the age plus the XP from earlier play.

**C-11. Clan flaw of Nosferatu.** The app adds no flaw and blocks no merit for this clan. The origin step says that a Nosferatu has the flaw Repulsive 2 from its clan, and that the player adds it to the sheet. Those 2 dots do not count in the number of flaw dots placed. The Storyteller checks it. [Open: CH1]

**C-53. Clan flaw of Caitiff.** A Caitiff has the flaw Suspect 1 from its clan. The app treats it like the one in C-11: it says so, the player adds it, and the dot does not count in the number of flaw dots placed. A new Caitiff cannot have the background Status. With XP from earlier play, and after approval, it can. Reference: V5 core rulebook, page 107.

## 2. Free dots

**C-12. Attributes.** From 1 to 5. Every attribute starts at 1. Free ratings: one at 4, three at 3, four at 2, one at 1.

**C-13. Skills.** From 0 to 5. Every skill starts at 0. A skill can have dots only after a build is picked.

| Build | Free ratings |
| --- | --- |
| Jack of all trades | One at 3, eight at 2, ten at 1 |
| Balanced | Three at 3, five at 2, seven at 1 |
| Specialist | One at 4, three at 3, three at 2, three at 1 |

**C-14. Disciplines.** From 0 to 5. A Discipline stands on a sheet once.

| Clan | Free dots |
| --- | --- |
| Most clans | 2 dots in one clan Discipline and 1 in another, or 1 dot in each of three clan Disciplines (homebrew) |
| Caitiff | The same, in any Disciplines |
| Thin-blood | 1 dot of Thin-Blood Alchemy, when the sheet has the merit Thin-blood Alchemist [Open: CH2] |

The predator type adds 1 dot in one of its Disciplines (C-5, C-6). It may go to a Discipline that has free clan dots.

**C-15. Which Disciplines a new character can have**

| Character | Disciplines |
| --- | --- |
| Without XP from earlier play | Those of the clan and of the predator type |
| With XP from earlier play | All, except Thin-Blood Alchemy |
| Caitiff | All, also Thin-Blood Alchemy (V5 core rulebook, page 107: any Discipline) |
| Thin-blood | Only Thin-Blood Alchemy, with or without XP from earlier play |

**C-16. Powers.** Each dot gives one power of its level or lower. So for every level L, a sheet with D dots has at most D − L + 1 powers of level L or higher. A power stands on a sheet once. A dot may stay without a power.

**C-17. Second Discipline.** Some powers need dots in another Discipline, shown in brackets in the [list](#discipline-powers). A power can be picked only when the sheet has those dots. When they go away later, the power stays and the sheet names what it needs.

**C-18. Merits and backgrounds.** They share one number of free dots: 7, plus 2 for an ancilla, plus those of the predator type. Homebrew entries count too. A thin-blood gets up to 3 more, only for merits from the thin-blood group. Each of those has 1 dot. [Open: CH2]

**C-19. Flaws.** The number to place is 2, plus 2 for an ancilla, plus those of the predator type. Too few or too many flaws never stop a sheet, and extra flaws give no XP or dots.

**C-20. Entries from the list.** An entry has a number of dots that the [list](#merits-backgrounds-and-flaws) allows for it. Entries of the Caitiff and thin-blood groups are only for that clan. C-53 has a limit on Status for Caitiff. The same entry may stand twice, for two different contacts for example.

**C-21. Specialties.** A skill needs at least 1 dot. A new character has these places, each for one specialty:

1. One in each of Academics, Craft, Performance and Science that has dots.
2. One from the predator type, in one of its skills that has dots.
3. One in any skill with dots.

The skills step offers only what fits these places. With XP from earlier play, every skill with dots can have specialties without a number. The server refuses only a specialty on a skill without dots. The Storyteller checks the rest (C-51).

**C-22. Rituals, ceremonies and formulas** can be typed for a character with dots in Blood Sorcery, Oblivion or Thin-Blood Alchemy, with a level from 1 up to those dots. During creation the app counts no XP for them. The Storyteller checks them (C-51).

## 3. Spending XP before approval

**C-23. Prices**

| Trait | Price of one step |
| --- | --- |
| Attribute | 5 × the new level |
| Skill | 3 × the new level |
| Clan Discipline | 5 × the new level |
| Other Discipline | 7 × the new level |
| Any Discipline of a Caitiff | 6 × the new level |
| Merit or background | 3 for each dot |
| Blood Potency | 10 × the new level |

Every step is paid on its own. Skill 1 to 3 costs 3 × 2 + 3 × 3 = 15.

**C-24. The cheapest way counts.** Players only set the dots they want. The app finds the lowest price for them:

1. *Attributes and skills:* sort the sheet's ratings from high to low, and the free ratings too. The highest rating gets the highest free one, and so on. Each rating pays the steps from its free rating up. A trait without a free rating starts at 0. A rating below its free one gives nothing back.
2. *Disciplines:* try both spreads, every way to give the free clan dots to clan Disciplines, and every place for the predator dot. The lowest sum counts. The spread that the player picked on the page only sets what the counter shows.
3. *Merits and backgrounds:* 3 XP for each dot above the free ones.
4. *Blood Potency:* the steps from its start (C-8) up.

**C-25. The limit.** XP needed is at most XP available.

**C-26. A single change.** A change that raises a rating is refused when XP needed would be above XP available. One exception: a sheet that is already over may still take dots that do not raise XP needed. Lowering is always allowed. In a draft, a change of clan, generation, age, predator type, build or XP from earlier play is saved even when it puts the sheet over the limit. Ratings then stay until the player lowers them, and the sheet cannot be sent.

**C-27. Highest Blood Potency.** XP cannot raise Blood Potency above this number, before or after approval:

| Generation | 10th, 11th | 12th, 13th | 14th to 16th |
| --- | --- | --- | --- |
| Highest | 4 | 3 | 0 |

A Farmer stays below 3. No other generation can be chosen.

**C-28. When the limits apply**

| Situation | Limits |
| --- | --- |
| Changing a draft | C-26 |
| Sending | All of C-1 to C-27, and C-53. A sheet with free dots left can be sent |
| Player changes a waiting character | All. A change that breaks one is refused, also one of clan or age |
| Storyteller edits an approved character | None of sections 1 to 3, except the ranges of C-12 to C-14, C-27, and that names come from the lists |
| An approved character returns unchanged | None. See C-29 |

**C-29. Returning.** A character that was approved in a chronicle can return to that same chronicle with the dots it had. The limits apply again when one of these changed: clan, generation, age, predator type, skill build, XP from earlier play, or any dot, power, specialty, merit, background or flaw.

**C-30. XP that is left** stays on the character. At the first approval, XP left is XP available minus XP needed. Nobody has to spend it.

## 4. XP after approval

**C-31. Prices**

| Bought | Price | Steps |
| --- | --- | --- |
| Attribute, skill, Discipline, Blood Potency | As in C-23 | 1 dot at a time |
| New merit or background from the list | 3 for each dot | Any number of dots the list allows |
| Higher merit or background from the list | 3 | 1 dot at a time, up to its highest |
| Homebrew entry of the chronicle | 3 for each dot | See C-48 |
| Specialty | 3 | One, in a skill with at least 1 dot |
| Ritual, ceremony or formula | 3 × its level | One |

**C-32. The first dot** in Academics, Craft, Performance or Science gives one specialty in that skill for free.

**C-33. Disciplines after approval.** Every character can learn every Discipline, with two exceptions. A thin-blood learns only Thin-Blood Alchemy. Only thin-bloods and Caitiff can learn Thin-Blood Alchemy. Whether a Discipline fits the story is for the Storyteller to say.

**C-34. Rituals.** Rituals go with Blood Sorcery, ceremonies with Oblivion, formulas with Thin-Blood Alchemy. The level is from 1 to the dots in that Discipline.

**C-35. Flaws** cannot be bought, raised or removed with XP.

**C-36. An award** is 1 to 500 XP with a reason.

**C-37. A purchase** needs at least its price in XP left. The highest rating is 5 for attributes, skills and Disciplines, the number in C-27 for Blood Potency, and the highest number in the list for a merit or background.

## 5. Blood Potency

**C-38.** The sheet shows this row for the character's current Blood Potency.

| Blood Potency | Blood Surge | Mending | Discipline bonus | Rouse re-roll up to level | Bane severity | Animal and bagged blood | Less Hunger per human | Kill needed below Hunger |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 1 | 0 | None | 0 | Full | 0 | None |
| 1 | 1 | 1 | 0 | 1 | 1 | Full | 0 | None |
| 2 | 1 | 2 | 1 | 1 | 1 | Half | 0 | None |
| 3 | 2 | 2 | 1 | 2 | 2 | Nothing | 0 | None |
| 4 | 2 | 3 | 2 | 2 | 2 | Nothing | 1 | None |
| 5 | 3 | 3 | 2 | 3 | 3 | Nothing | 1 | 2 |
| 6 | 3 | 3 | 3 | 3 | 3 | Nothing | 2 | 2 |
| 7 | 4 | 3 | 3 | 4 | 4 | Nothing | 2 | 2 |
| 8 | 4 | 4 | 4 | 4 | 4 | Nothing | 2 | 3 |
| 9 | 5 | 4 | 4 | 5 | 5 | Nothing | 2 | 3 |
| 10 | 5 | 5 | 5 | 5 | 5 | Nothing | 3 | 3 |

The app uses three of these: the Discipline bonus in rolls (P9 in [dice-rules.md](dice-rules.md)), Mending in Heal (C-44) and the second die of a Rouse check (R5 to R9). The table applies the others. Blood Surge dice go into a roll as a modifier. The table on the publisher's website has 1 more for every Blood Surge, and for bane severity from Blood Potency 1. The numbers above count.

## 6. Trackers

**C-39. Ranges**

| Tracker | Lowest | Highest | A new character |
| --- | --- | --- | --- |
| Health boxes | | Stamina + 3 | No damage |
| Willpower boxes | | Composure + Resolve | No damage |
| Hunger | 0 | 5 | 1 [Open: CH4] |
| Humanity | 0 | 10 | C-7 |
| Stains | 0 | 10 − Humanity | 0 |

**C-40. Damage** is two numbers for each tracker, superficial and aggravated. Together they are at most the number of boxes. When the number of boxes falls below the damage, superficial damage goes first, then aggravated. [Open: CH5]

**C-41. Tapping a Health or Willpower box**

- An empty box: that box and every empty box before it get superficial damage.
- A superficial box: that one box becomes aggravated.
- An aggravated box: that one box becomes empty.

Boxes keep their place while the page is open. After loading, or after a change from elsewhere, they stand in the order aggravated, superficial, empty.

**C-42. Tapping a Hunger box** sets Hunger to the number of that box. Tapping the box of the current number takes 1 off.

**C-43. Stains** fill the empty Humanity boxes from the right. Stains above the empty boxes cannot be entered. Their effects, aggravated Willpower damage and 2 fewer dice in every pool, are marked by hand. When Humanity is raised, stains that no longer fit go.

**C-44. Heal** rolls one Rouse check (R1 to R4). On 1 to 5, Hunger rises by 1. Either way, superficial Health damage falls by the Mending number, and not below 0. Heal is refused at Hunger 5 and without superficial Health damage. Aggravated damage changes only by hand.

**C-45. After a day's sleep,** all superficial Willpower damage goes and aggravated damage stays (homebrew).

**C-46. Remorse** follows M1 to M4 in [dice-rules.md](dice-rules.md). It needs at least 1 stain. The number of dice is 10 − Humanity − stains, and at least 1. Humanity falls by 1 without a success, and not below 0. The stains go either way.

**C-47. Accept the loss** takes 1 Humanity, not below 0, and removes the stains without a roll. It needs at least 1 stain. The app does not check for more stains than empty boxes.

**C-52. Full trackers.** V5 takes 2 dice from pools when Health (physical pools) or Willpower (social and mental pools) is full of damage. Homebrew dice ignore this. In a chronicle that switches "Full trackers take no dice" off, or uses default V5, the app takes them by itself. Section 3 of [dice-rules.md](dice-rules.md) has the rule and its cases. CHAR-81 says who is told.

## 7. Homebrew entries

**C-48. An entry in the chronicle's list**

1. It is a merit, a background or a flaw.
2. It has 1 to 5 possible numbers of dots, each from 1 to 5. Gaps are allowed, so it can have only 2 and 4.
3. Each possible number has its own text and its own dice, from −5 to +5. Dots and dice are separate.
4. Only the line for the dots on the sheet counts. Lines are never added up.
5. A sheet can start at any possible number and pays all its dots at once: 3 XP for each dot, or free dots during creation.
6. Raising goes to the next possible number and costs 3 XP for each dot between.
7. A flaw costs no XP and gives none.

**C-49. An entry that a player types** during creation has a kind, a name, 1 to 5 dots, dice from −5 to +5 and "When it applies". It costs what a listed entry costs. A name that is in the official list for that kind is refused, and the page offers the listed entry. After approval, nobody can buy a typed entry. A player who wants one talks to the Storyteller outside the app, and the Storyteller adds it to the homebrew list if they agree.

**C-50. Dice of entries**

| Entry | Dice from | Who sets them |
| --- | --- | --- |
| From the official list | The sheet. 0 until someone changes it | The player until approval, then the Storyteller |
| Typed by the player | The sheet | The same |
| From the chronicle's list | The entry's line for the current dots | The Storyteller, in the list |

Dice go from −5 to +5, with a text on when they apply. How they count in a roll is in P1 to P12 of [dice-rules.md](dice-rules.md).

## 8. What the Storyteller checks

**C-51.** The app shows these but does not refuse them: number and place of specialties; Humanity; the dice of a merit, background or flaw; that predator type dots went to the right entries; the number of flaws, with the clan flaw of Nosferatu and Caitiff; rituals, ceremonies and formulas from creation; the amount of XP from earlier play.

## 9. Test cases

Each case runs in the browser's rules and against the server. "Allowed" means that the sheet can be sent.

**The base character:** Brujah, neonate, 13th generation, Cleaver, build Balanced, 0 XP from earlier play, all attributes 1, no other dots, a name. It has 15 XP available. A case names only what is different. Ratings go from high to low, and which trait has which rating does not matter.

### Origin

| Case | Origin | Result | Tests |
| --- | --- | --- | --- |
| C-T1 | The base character | Allowed, 15 XP, Blood Potency 1, Humanity 7 | C-2 |
| C-T2 | Ancilla, 12th | Refused | C-2 |
| C-T3 | Ancilla, 11th | Allowed, 35 XP, Blood Potency 2, Humanity 6 | C-2 |
| C-T4 | Neonate, 11th | Refused | C-2 |
| C-T5 | Neonate, 14th | Refused | C-2 |
| C-T6 | Childer, 11th | Refused | C-2 |
| C-T7 | Childer, 12th | Allowed, 0 XP, Blood Potency 1 | C-2 |
| C-T8 | Childer, 14th | Allowed, 0 XP, Blood Potency 0 | C-2 |
| C-T9 | Childer, 9th or 17th | Refused | C-2 |
| C-T10 | Thin-blood, childer, 14th, no predator type | Allowed, Blood Potency 0 | C-3, C-4 |
| C-T11 | Thin-blood, childer, 13th | Refused | C-3 |
| C-T12 | Thin-blood, neonate, 14th | Refused | C-3 |
| C-T13 | Ventrue, Farmer | Refused | C-4 |
| C-T14 | Ventrue, Bagger | Refused | C-4 |
| C-T15 | Ventrue, Siren | Allowed | C-4 |
| C-T16 | No predator type | Refused | C-4 |
| C-T17 | Ancilla, 10th, Alleycat | Allowed, Humanity 5 | C-7 |
| C-T18 | Childer, 13th, Grim Reaper | Allowed, Humanity 8 | C-7 |
| C-T19 | Blood Leech | Allowed, Humanity 6, Blood Potency 2 | C-7, C-8 |
| C-T20 | Childer, 14th, Blood Leech | Allowed, Humanity 6, Blood Potency 0 | C-8 |
| C-T21 | XP from earlier play 500 | Allowed, 515 XP | C-9 |
| C-T22 | XP from earlier play 501, −1 or 2.5 | Refused | C-9 |

### Attributes and skills

| Case | Different from the base | XP needed | XP available | Result |
| --- | --- | --- | --- | --- |
| C-T23 | Attributes 4, 3, 3, 3, 2, 2, 2, 2, 1 | 0 | 15 | Allowed |
| C-T24 | Attributes 3, 3, 3, 3, 2, 2, 2, 2, 2 | 10 | 15 | Allowed |
| C-T25 | Attributes 4, 3, 3, 3, 3, 2, 2, 2, 1 | 15 | 15 | Allowed |
| C-T26 | Attributes 4, 4, 3, 3, 2, 2, 2, 2, 1 | 20 | 15 | Refused |
| C-T27 | C-T26 as an ancilla, 11th | 20 | 35 | Allowed |
| C-T28 | Attributes 5, 3, 3, 3, 2, 2, 2, 2, 1 | 25 | 15 | Refused |
| C-T29 | C-T24 as a childer, 13th | 10 | 0 | Refused |
| C-T30 | C-T29 with 10 XP from earlier play | 10 | 10 | Allowed |
| C-T31 | One attribute at 0 or 6 | | | Refused |
| C-T32 | No build, one skill at 1 | | | Refused |
| C-T33 | Jack of all trades: 3, eight at 2, ten at 1 | 0 | 15 | Allowed |
| C-T34 | Balanced: three at 3, five at 2, seven at 1 | 0 | 15 | Allowed |
| C-T35 | Specialist: 4, three at 3, three at 2, three at 1 | 0 | 15 | Allowed |
| C-T36 | Jack of all trades: one at 4 | 12 | 15 | Allowed |
| C-T37 | Balanced: one at 5 | 27 | 15 | Refused |
| C-T38 | Specialist: one at 5 | 15 | 15 | Allowed |
| C-T39 | Specialist: two at 4 | 12 | 15 | Allowed |
| C-T40 | Balanced: C-T34 and one more at 1 | 3 | 15 | Allowed |
| C-T41 | Jack of all trades: 3, nine at 2, nine at 1 | 6 | 15 | Allowed |
| C-T42 | Balanced: four at 3 | 9 | 15 | Allowed |
| C-T43 | C-T24 and C-T42 together | 19 | 15 | Refused |
| C-T44 | C-T24 and C-T40 together | 13 | 15 | Allowed |

### Disciplines and powers

| Case | Different from the base | XP needed | XP available | Result |
| --- | --- | --- | --- | --- |
| C-T45 | Presence 2, Celerity 1 | 0 | 15 | Allowed |
| C-T46 | Presence 1, Celerity 1, Potence 1 | 0 | 15 | Allowed |
| C-T47 | Presence 3 | 15 | 15 | Allowed |
| C-T48 | Presence 2, Celerity 2 | 10 | 15 | Allowed |
| C-T49 | Presence 2, Celerity 1, Potence 1 | 5 | 15 | Allowed |
| C-T50 | Presence 2, Celerity 1, Dominate 1 | 0 | 15 | Allowed |
| C-T51 | Presence 2, Celerity 1, Dominate 2 | 14 | 15 | Allowed |
| C-T52 | Presence 2, Celerity 1, Dominate 1, Animalism 1 | 7 | 15 | Allowed |
| C-T53 | Dominate 3 | 35 | 15 | Refused |
| C-T54 | Scene Queen, Potence 3, Celerity 1 | 0 | 15 | Allowed |
| C-T55 | Presence 2, Celerity 1, Auspex 1 | | | Refused, Auspex is not offered |
| C-T56 | C-T55 with 20 XP from earlier play | 7 | 35 | Allowed |
| C-T57 | Presence twice, 1 dot each | | | Refused |
| C-T58 | Caitiff, Presence 2, Celerity 2 | 12 | 15 | Allowed |
| C-T59 | Caitiff, Presence 2, Celerity 1, Potence 1 | 6 | 15 | Allowed |
| C-T60 | Caitiff, Thin-Blood Alchemy 1 | 0 | 15 | Allowed |
| C-T61 | Thin-Blood Alchemy 1, 100 XP from earlier play | | | Refused |
| C-T62 | C-T10 with Thin-Blood Alchemy 1 and Thin-blood Alchemist | 0 | 0 | Allowed |
| C-T63 | C-T10 with Thin-Blood Alchemy 1, without the merit | 5 | 0 | Refused |
| C-T64 | C-T62 with Alchemy 2 and 10 XP from earlier play | 10 | 10 | Allowed |
| C-T65 | C-T10 with Celerity 1 and 50 XP from earlier play | | | Refused |
| C-T66 | Toreador, Osiris, Blood Sorcery 1 | | | Refused, not offered |
| C-T67 | Tremere, Osiris, Blood Sorcery 3, Auspex 1 | 0 | 15 | Allowed |
| C-T68 | Hecata, Bagger, Oblivion 3, Auspex 1 | 0 | 15 | Allowed |
| C-T69 | Lasombra, Bagger, Oblivion 3, Dominate 1 | 15 | 15 | Allowed |
| C-T70 | Toreador, Graverobber, Oblivion 1 | 0 | 15 | Allowed |

| Case | Dots | Levels of the powers | Result |
| --- | --- | --- | --- |
| C-T71 | Presence 2 | 2, 1 | Allowed |
| C-T72 | Presence 2 | 1, 1 | Allowed |
| C-T73 | Presence 2 | 1 | Allowed, 1 power left to pick |
| C-T74 | Presence 2 | 2, 2 | Refused |
| C-T75 | Presence 2 | 1, 1, 1 | Refused |
| C-T76 | Presence 3 | 3, 2, 1 | Allowed |
| C-T77 | Presence 3 | 3, 2, 2 | Refused |
| C-T78 | Presence 1, no Protean | Eyes of the Serpent, which needs Protean 1 | Refused |
| C-T79 | Presence 2 | Awe, twice | Refused |

### Merits, backgrounds and flaws

| Case | Different from the base | XP needed | XP available | Result |
| --- | --- | --- | --- | --- |
| C-T80 | 9 dots of merits and backgrounds | 0 | 15 | Allowed |
| C-T81 | 10 dots | 3 | 15 | Allowed |
| C-T82 | 14 dots | 15 | 15 | Allowed |
| C-T83 | 15 dots | 18 | 15 | Refused |
| C-T84 | Ancilla, 11th, 11 dots | 0 | 35 | Allowed |
| C-T85 | C-T10 with 7 dots of others and 3 thin-blood merits | 0 | 0 | Allowed |
| C-T86 | C-T10 with 8 dots of others | 3 | 0 | Refused |
| C-T87 | C-T10 with 7 dots of others and 4 thin-blood merits | 3 | 0 | Refused |
| C-T88 | Beautiful 1 (the list has only 2) | | | Refused |
| C-T89 | Haven 4 (the list has 1 to 3) | | | Refused |
| C-T90 | Mark of Caine 2 (only for Caitiff) | | | Refused |
| C-T91 | Homebrew entry with only 2 and 4, taken at 4 | 0 | 15 | Allowed |
| C-T92 | The same entry at 3 | | | Refused |
| C-T93 | C-T80 and that entry at 4 | 12 | 15 | Allowed |
| C-T94 | No flaws, or 12 dots of flaws | 0 | 15 | Allowed |
| C-T95 | An entry with +6 or −6 dice | | | Refused |
| C-T169 | Caitiff, Status 1 | | | Refused |
| C-T170 | Caitiff, Status 1, 5 XP from earlier play | 0 | 20 | Allowed |
| C-T171 | Caitiff without Suspect | 0 | 15 | Allowed, with a note (C-53) |

### Blood Potency before approval

| Case | Different from the base | XP needed | XP available | Result |
| --- | --- | --- | --- | --- |
| C-T96 | Blood Potency 2 | 20 | 15 | Refused |
| C-T97 | Blood Potency 2, 5 XP from earlier play | 20 | 20 | Allowed |
| C-T98 | Ancilla, 11th, Blood Potency 3 | 30 | 35 | Allowed |
| C-T99 | Ancilla, 11th, Blood Potency 4 | 70 | 35 | Refused |
| C-T100 | C-T99 with 35 XP from earlier play | 70 | 70 | Allowed |
| C-T101 | Ancilla, 11th, Blood Potency 5, 500 XP from earlier play | | | Refused, 4 is the highest |
| C-T102 | Blood Potency 4, 500 XP from earlier play | | | Refused, 3 is the highest |
| C-T103 | Ancilla, 11th, Farmer, Blood Potency 3 | | | Refused |
| C-T104 | Childer, 14th, Blood Potency 1, 500 XP from earlier play | | | Refused |
| C-T105 | Ancilla, 11th, Blood Leech, Blood Potency 4 | 40 | 35 | Refused |

### Single changes to a draft

| Case | Draft | Change | Result | Tests |
| --- | --- | --- | --- | --- |
| C-T106 | C-T25 | One attribute from 2 to 3 | Refused, the rating stays 2 | C-26 |
| C-T107 | C-T25 | Age to childer | Saved. 15 XP needed, 0 available. Cannot be sent | C-26 |
| C-T108 | C-T107 | One skill from 0 to 3 | Saved, because it is a free dot | C-26 |
| C-T109 | C-T107 | Lower the fifth attribute at 3 to 2 | Saved. 0 XP needed. Can be sent | C-26 |
| C-T110 | C-T25, waiting for approval | Age to childer | Refused | C-28 |

### Specialties

| Case | Skills with dots, and what is there | Offered | Tests |
| --- | --- | --- | --- |
| C-T111 | Brawl, Persuasion, no specialty yet | Persuasion (Cleaver), and one in either skill | C-21 |
| C-T112 | Brawl, Persuasion, both with 1 specialty | None | C-21 |
| C-T113 | C-T112 and Science | One in Science | C-21 |
| C-T114 | C-T112 with 1 XP from earlier play | One in every skill with dots | C-21 |
| C-T115 | A specialty in a skill with 0 dots | Refused, also by the server | C-21 |

### Purchases after approval

| Case | Character and purchase | Price | XP left | Result |
| --- | --- | --- | --- | --- |
| C-T116 | Strength 1 to 2 | 10 | 15 | Bought, 5 left |
| C-T117 | Awareness 2 to 3 | 9 | 9 | Bought, 0 left |
| C-T118 | Awareness 2 to 3 | 9 | 8 | Refused |
| C-T119 | Awareness 2 to 4 in one step | | 50 | Refused |
| C-T120 | Strength 5 to 6 | | 50 | Refused |
| C-T121 | Brujah, Celerity 1 to 2 | 10 | 50 | Bought, 40 left |
| C-T122 | Brujah, new Auspex 1 | 7 | 50 | Bought, 43 left |
| C-T123 | Caitiff, Celerity 2 to 3 | 18 | 50 | Bought, 32 left |
| C-T124 | Brujah, new Thin-Blood Alchemy 1 | | 50 | Refused |
| C-T125 | Caitiff, new Thin-Blood Alchemy 1 | 6 | 50 | Bought, 44 left |
| C-T126 | Thin-blood, new Celerity 1 | | 50 | Refused |
| C-T127 | Thin-blood, Thin-Blood Alchemy 1 to 2 | 10 | 50 | Bought, 40 left |
| C-T128 | Resources 1 to 2 | 3 | 50 | Bought, 47 left |
| C-T129 | New Allies at 3 | 9 | 50 | Bought, 41 left |
| C-T130 | Homebrew with only 2 and 4, new at 2 | 6 | 50 | Bought, 44 left |
| C-T131 | The same, new at 4 | 12 | 50 | Bought, 38 left |
| C-T132 | The same, from 2 to 4 | 6 | 50 | Bought, 44 left |
| C-T133 | The same, from 2 to 3 | | 50 | Refused |
| C-T134 | Specialty in a skill with 2 dots | 3 | 50 | Bought, 47 left |
| C-T135 | Specialty in a skill with 0 dots | | 50 | Refused |
| C-T136 | Science 0 to 1, with a specialty | 3 | 50 | Bought, 47 left, the specialty is free |
| C-T137 | Blood Sorcery 2, ritual of level 2 | 6 | 50 | Bought, 44 left |
| C-T138 | Blood Sorcery 2, ritual of level 3 | | 50 | Refused |
| C-T139 | 13th generation, Blood Potency 2 to 3 | 30 | 50 | Bought, 20 left |
| C-T140 | 13th generation, Blood Potency 3 to 4 | | 50 | Refused |
| C-T141 | 11th generation, Blood Potency 3 to 4 | 40 | 50 | Bought, 10 left |
| C-T142 | 11th generation, Blood Potency 4 to 5 | | 50 | Refused |
| C-T143 | 11th generation, Farmer, Blood Potency 2 to 3 | | 50 | Refused |
| C-T144 | A flaw | | 50 | Refused |
| C-T145 | Award of 1 or 500 XP with a reason | | | Allowed |
| C-T146 | Award of 0 or 501 XP, or without a reason | | | Refused |

### Trackers

E is an empty box, S superficial, A aggravated.

| Case | Before | Action | After | Tests |
| --- | --- | --- | --- | --- |
| C-T147 | Stamina 2 | Load | 5 Health boxes | C-39 |
| C-T148 | Composure 3, Resolve 2 | Load | 5 Willpower boxes | C-39 |
| C-T149 | E E E E E | Tap box 3 | S S S E E | C-41 |
| C-T150 | S S S E E | Tap box 2 | S A S E E. After loading: A S S E E | C-41 |
| C-T151 | A S S E E | Tap box 1 | E S S E E. After loading: S S E E E | C-41 |
| C-T152 | Hunger 2 | Tap box 4 | Hunger 4 | C-42 |
| C-T153 | Hunger 4 | Tap box 4 | Hunger 3 | C-42 |
| C-T154 | Hunger 1 | Tap box 1 | Hunger 0 | C-42 |
| C-T155 | Blood Potency 1, 2 superficial Health damage, Hunger 2 | Heal, the die shows 6 | 1 superficial, Hunger 2 | C-44 |
| C-T156 | The same | Heal, the die shows 5 | 1 superficial, Hunger 3 | C-44 |
| C-T157 | Blood Potency 2, 1 superficial and 1 aggravated, Hunger 4 | Heal, the die shows 1 | 1 aggravated, Hunger 5 | C-44 |
| C-T158 | Hunger 5, 1 superficial | Heal | Refused, no die is rolled | C-44 |
| C-T159 | Only aggravated Health damage | Heal | Refused | C-44 |
| C-T160 | Willpower A S S E E | After a day's sleep | A E E E E | C-45 |
| C-T161 | Humanity 7, 1 stain | Remorse, the dice show 5 and 6 | Humanity 7, no stains | C-46 |
| C-T162 | Humanity 7, 1 stain | Remorse, the dice show 5 and 2 | Humanity 6, no stains | C-46 |
| C-T163 | Humanity 7, 3 stains | Remorse | 1 die | C-46 |
| C-T164 | Humanity 7, no stains | Remorse or Accept the loss | Refused | C-46, C-47 |
| C-T165 | Humanity 7, 1 stain | Accept the loss | Humanity 6, no stains, no roll | C-47 |
| C-T166 | Humanity 7 | Set 4 stains | Refused, 3 is the most | C-39 |
| C-T167 | Humanity 7, 3 stains | Set Humanity to 8 | Humanity 8, 2 stains | C-43 |
| C-T168 | Health A S S S S, Stamina falls from 2 to 1 | Load | A S S S | C-40 |

## 10. Lists

Names, dots and levels only. The [official wiki](https://vtm.paradoxwikis.com) is the source for merits, backgrounds, flaws and powers.

### Attributes

| Physical | Social | Mental |
| --- | --- | --- |
| Strength, Dexterity, Stamina | Charisma, Manipulation, Composure | Intelligence, Wits, Resolve |

### Skills

| Group | Skills |
| --- | --- |
| Physical | Athletics, Brawl, Craft, Drive, Firearms, Larceny, Melee, Stealth, Survival |
| Social | Animal Ken, Etiquette, Insight, Intimidation, Leadership, Performance, Persuasion, Streetwise, Subterfuge |
| Mental | Academics, Awareness, Finance, Investigation, Medicine, Occult, Politics, Science, Technology |

### Clans and their Disciplines

| Clan | Disciplines |
| --- | --- |
| Banu Haqim | Blood Sorcery, Celerity, Obfuscate |
| Brujah | Celerity, Potence, Presence |
| Caitiff | Any |
| Gangrel | Animalism, Fortitude, Protean |
| Hecata | Auspex, Fortitude, Oblivion |
| Lasombra | Dominate, Oblivion, Potence |
| Malkavian | Auspex, Dominate, Obfuscate |
| Ministry | Obfuscate, Presence, Protean |
| Nosferatu | Animalism, Obfuscate, Potence |
| Ravnos | Animalism, Obfuscate, Presence |
| Salubri | Auspex, Dominate, Fortitude |
| Thin-blood | Thin-Blood Alchemy |
| Toreador | Auspex, Celerity, Presence |
| Tremere | Auspex, Blood Sorcery, Dominate |
| Tzimisce | Animalism, Dominate, Protean |
| Ventrue | Dominate, Fortitude, Presence |

The 12 Disciplines are Animalism, Auspex, Blood Sorcery, Celerity, Dominate, Fortitude, Obfuscate, Oblivion, Potence, Presence, Protean and Thin-Blood Alchemy. There is no field for sect.

### Merits, backgrounds and flaws

The number after a name is the dots it can have. "1 to 3" means 1, 2 or 3.

| Group | Merits | Backgrounds | Flaws |
| --- | --- | --- | --- |
| Linguistics | Linguistics 1 to 5 | | Illiterate 2 |
| Looks | Beautiful 2, Stunning 4, Semblance of the Methuselah 1 or 2, Famous Face 1, Ingénue 1, Remarkable Feature 1, Up All Night 2 to 4, Scene Kid 1 | | Ugly 1, Repulsive 2, Stench 1, Transparent 1, Unblinking Visage 2 |
| Substance use | High Functioning Addict 1 | | Addiction 1, Hopeless Addiction 2 |
| Archaic | Custodian of History 1 | | Living in the Past 1, Archaic 2, Grief Phobia 1, Old Tricks 1 |
| Bonding | Bond Resistance 1 to 3, Short Bond 2, Unbondable 5, Bonds of Fealty 3, Enduring Bond 1 | | Bond Junkie 1, Long Bond 1, Bondslave 2, Two Masters 1 |
| Feeding | Bloodhound 1, Iron Gullet 3, Vessel Recognition 1, Drive-thru 1 | | Prey Exclusion 1, Methuselah's Thirst 1, Farmer 2, Organovore 2, Vein Tapper 1, Outdated Preference 2, Resonance Sensitivity 1, Resonance Mimic 2, Sloppy Feeder 2 |
| Mythic | Eat Food 2, Cold Dead Hunger 3, Pack Diablerie 2, Luck of the Devil 4, Nuit Mode 2, Object of Power 1 to 3, Ley Line Leach 1, Persistent Blush 3 | | Folkloric Bane 1, Folkloric Block 1, Stigmata 1, Stake Bait 2, Starving Decay 2, Cursed Object 1, Twice Cursed 2, Resistant Blush 1, Land Locked 1, Corpse Flesh 2 |
| Psychological | Unholy Will 2 to 4, Zealotry 1 to 3, Penitence 1 to 5, Soothed Beast 1, False Love 1 | | Beacon of Profanity 1, Crisis of Faith 1, Horrible Scars of Penitence 1, Groveling Worm 2 |
| Blood ties and diablerie | Consanguineous Sense 2, Consanguineous Influence 2, Sins of the Father 2 or 3 | | Blatant Diablerist 1, Inherited Bane 2, Disease Vector 1, Plaguebringer 1 or 2 |
| Other | Check the Trunk 1, Side Hustler 2, Tempered Will 3, Untouchable 5, Mystic of the Void 1 or 2 | | Knowledge Hungry 1, Prestation Debts 1, Risk-Taker 1, Weak-Willed 2 |
| Cults | Apocryphal Texts 1, Inspired Artist 2, Traveling Preacher 2, Memories of the Fallen 2, Streamer 2, Gardener 1 to 5, Dark Mother's Song 2, Fire Resistant 1, Vigilant 2, Fixer 2, Go to Ground 1, Insidious Whispers 2, Gematria 1, Bull-Slayer 3, Bargainer 1, Archangel's Grace 3 | | Excommunicated 1 or 2, Faithless 2, Ashe Addiction 2, Schism 1, False Alarm 1, Empty 1, Failed Initiate 1, Yearning 1 |
| Caitiff (only this clan) | Favored Blood 4, Mark of Caine 2, Mockingbird 3, Sun-Scarred 5, Uncle Fangs 3 | | Befouling Vitae 2, Clan Curse 2, Debt Peon 2, Liquidator 1, Muddled Blood 1, Walking Omen 2, Word-Scarred 1 |
| Thin-blood (only this clan) | Anarch Comrades 1, Camarilla Contact 1, Catenating Blood 1, Day Drinker 1, Discipline Affinity 1, Lifelike 1, Thin-blood Alchemist 1, Vampiric Resilience 1, Abhorrent Blood 1, Faith-Proof 1, Low Appetite 1, Lucid Dreamer 1, Mortality's Mien 1, Swift Feeder 1 | | Shunned by the Anarchs 1, Branded by the Camarilla 1, Bestial Temper 1, Clan Curse 1, Vitae Dependency 1, Dead Flesh 1, Baby Teeth 1, Mortal Frailty 1, Heliophobia 1, Night Terrors 1, Plague Bearers 1, Sloppy Drinker 1, Sun-Faded 1, Supernatural Tell 1, Twilight Presence 1, Unending Hunger 1 |
| Allies | | Allies 1 to 5 | Enemy 1 to 5 |
| Contacts | | Contacts 1 to 3 | |
| Fame | | Fame 1 to 5, Influencer 1, Enduring Fame 1 | Dark Secret 1 to 5, Infamy 1 to 5, Banned From 1 to 3 |
| Influence | | Influence 1 to 5 | Disliked 1, Despised 2 |
| Haven | | Haven 1 to 3, Hidden Armory 1 to 5, Cell 1 to 5, Watchmen 1 to 5, Laboratory 1 to 5, Library 1 to 5, Location 1, Luxury 1, Postern 1 to 5, Security System 1 to 5, Surgery 1, Warding 1 to 5, Holy Ground 1, Shrine 1 to 3, Business Establishment 2 or 3, Furcus 1 to 3, Machine Shop 1 to 5, Mobile 1 to 3, Armored 1, Smugglers Stash 1 or 2, Spare Plates 2 | No Haven 1, Creepy 1, Haunted 1 to 5, Compromised 2, Shared 1 or 2, On the Rails 1, Temperamental 1 |
| Herd | | Herd 1 to 5 | Obvious Predator 2 |
| Mask | | Mask 1 or 2, Zeroed 1, Cobbler 1 | Known Corpse 1, Known Blankbody 2 |
| Mawla | | Mawla 1 to 5 | Adversary 1 to 5, Secret Master 1, Shameful Childe 1, Touchstone Embraced by Your Enemies 2 |
| Resources | | Resources 1 to 5 | Destitute 1 |
| Retainers | | Retainers 1 to 3 | Stalkers 1 |
| Status | | Status 1 to 5, City Secrets 1 to 3 | Suspect 1, Shunned 2, Mortal Pretender 1 |

### Discipline powers

In brackets: the second Discipline that the power needs, with its dots.

| Discipline | Level | Powers |
| --- | --- | --- |
| Animalism | 1 | Bond Famulus, Sense the Beast |
| | 2 | Animal Messenger (Auspex 1), Atavism, Feral Whispers, Leash the Beast (Fortitude 1), Tracing the Blood |
| | 3 | Animal Succulence, Augury (Auspex 1), Awaken the Parasite, Messenger's Command (Dominate 1), Plague of Beasts, Quell the Beast, Scent of Prey, Unliving Hive (Obfuscate 2) |
| | 4 | Subsume the Spirit, Sway the Flock |
| | 5 | Animal Dominion, Coax the Bestial Temper, Drawing Out the Beast, Spirit Walk |
| Auspex | 1 | Heightened Senses, Sense the Unseen |
| | 2 | Panacea (Fortitude 1), Premonition, Reveal Temperament, Unerring Pursuit (Dominate 1) |
| | 3 | Fatal Flaw (Oblivion 1), Haruspex (Oblivion 1), Read the Room, Reveal the Invisible Leash, Scry the Soul, Share the Senses, Vermin Vision (Animalism 2) |
| | 4 | Heart Laid Bare, Spirit's Touch |
| | 5 | Clairvoyance, Possession (Dominate 3), Telepathy, Unburdening the Bestial Soul (Dominate 3) |
| Blood Sorcery | 1 | A Taste for Blood, Corrosive Vitae, Koldunic Sorcery, Shape the Sanguine Sacrament |
| | 2 | Blood's Curse, Extinguish Vitae, Scour Secrets, Vinculum Magnum |
| | 3 | Blood of Potency, Ripples of the Heart, Scorpion's Touch, Transitive Bond |
| | 4 | Blood Aegis, Fulminating Vitae, Marionette, Theft of Vitae |
| | 5 | Baal's Caress, Cauldron of Blood, Reclamation of Vitae |
| Celerity | 1 | Cat's Grace, Fluent Swiftness, Rapid Reflexes |
| | 2 | Fleetness, Rush Job |
| | 3 | A Thousand Cuts, Blink, Traversal, Weaving |
| | 4 | Blurred Momentum, Draught of Elegance, Faster than Light, Unerring Aim (Auspex 2), Unseen Strike (Obfuscate 4) |
| | 5 | Lightning Strike, Split Second |
| Dominate | 1 | Cloud Memory, Compel, Slavish Devotion (Fortitude 1) |
| | 2 | Dementation (Obfuscate 2), Domitor's Favor, Mesmerize, The Stolen Voice |
| | 3 | Chain of Command, Forgetful Mind, Submerged Directive |
| | 4 | Ancestral Dominion (Blood Sorcery 2), Implant Suggestion (Presence 1), Rationalize, Tabula Rasa |
| | 5 | Lethe's Call, Mass Manipulation, Terminal Decree |
| Fortitude | 1 | Fluent Endurance, Resilience, Unswayable Mind |
| | 2 | Earth's Perseverance, Enduring Beasts (Animalism 1), Invigorating Vitae (Auspex 1), Obdurate (Potence 2), Self-Assurance, Toughness |
| | 3 | Calloused Soul, Defy Bane, Fortify the Inner Façade, Seal the Beast's Maw, Valeren (Auspex 1) |
| | 4 | Draught of Endurance, Gorgon's Scales, Shatter |
| | 5 | Flesh of Marble, Meat Shields, Prowess from Pain |
| Obfuscate | 1 | Cloak of Shadows, Ensconce, Mask of Ages, Silence of Death |
| | 2 | Cache, Chimerstry (Presence 1), Doubletalk (Auspex 1), Ghost's Passing (Animalism 1), Unseen Passage, Ventriloquism (Auspex 2) |
| | 3 | Fata Morgana (Presence 2), Ghost in the Machine, Guise of the Departed (Oblivion 1), Mask of a Thousand Faces, Mask of Isolation (Dominate 1), Mental Maze (Dominate 1), Mind Masque (Dominate 2) |
| | 4 | Conceal (Auspex 3), Seclusion (Dominate 1), Vanish |
| | 5 | Cloak the Gathering, Impostor's Guise |
| Oblivion | 1 | Ashes to Ashes, Binding Fetter, Oblivion Sight, Shadow Cloak |
| | 2 | Arms of Ahriman (Potence 2), Fatal Precognition (Auspex 2), Fatal Prediction (Auspex 2), Shadow Cast, Where the Veil Thins |
| | 3 | Aura of Decay, Passion Feast (Fortitude 2), Shadow Perspective, Shadow Servant (Auspex 1), Touch of Oblivion |
| | 4 | Necrotic Plague, Profane the Sanctified, Stygian Shroud, Umbrous Clutch |
| | 5 | Shadow Step, Skuld Fulfilled, Tenebrous Avatar, The Darkness Within, Withering Spirit |
| Potence | 1 | Fluent Strength, Lethal Body, Soaring Leap |
| | 2 | Prowess, Relentless Grasp |
| | 3 | Brutal Feed, Exuberance, Spark of Rage (Presence 3), Uncanny Grip, Wrecker |
| | 4 | Crash Down, Draught of Might |
| | 5 | Earth Shock, Fist of Caine, Subtle Hammer |
| Presence | 1 | Awe, Daunt, Eyes of the Serpent (Protean 1) |
| | 2 | Lingering Kiss, Melpominee, Predator's Lure |
| | 3 | Clear the Field (Dominate 3), Dread Gaze, Entrancement, Invigorating Display, Passion Leech (Auspex 2), Thrown Voice (Auspex 1), True Love's Face (Obfuscate 3) |
| | 4 | Inflame Desire (Obfuscate 1), Irresistible Voice (Dominate 1), Magnum Opus (Auspex 3), Suffuse the Edifice, Summon, Wingman |
| | 5 | Majesty, Star Magnetism |
| Protean | 1 | Eyes of the Beast, Squirm, Weight of the Feather |
| | 2 | Feral Weapons, Serpent's Kiss, The False Sip (Fortitude 1), Vicissitude (Dominate 2) |
| | 3 | Earth Meld, Fleshcrafting (Dominate 2), Masque of Death (Oblivion 2), Shapechange, Visceral Absorption (Blood Sorcery 2) |
| | 4 | Horrid Form (Dominate 2), Metamorphosis |
| | 5 | Blood Form (Blood Sorcery 2), Face of the Victim, Master of Forms, Mist Form, One with the Land (Animalism 2), Swarm, The Heart of Darkness (Fortitude 2), The Unfettered Heart |
| Thin-Blood Alchemy | 1 | Body Paint, Checkout Time, Elevate, Far Reach, Food Stain, Gaoler's Bane, Haze, Mercurian Tongue, Plug-In, Portable Shade, Speak From the Heart |
| | 2 | Advanced Torpor, Blacklight Surprise, Blood of Mandagloire, Blue State, Counterfeit Discipline, Envelop, Friends List, Mirror of Trust, Red's Flaming Hot Sauce, Whiff-Its |
| | 3 | Bleed Out, Chemically-Induced Flashback, Concoct Ashe, Defractionate, Diamond Skin, Fang-Stinger, Fireskin, Freezer Fluid, Hospital Chains, Mandagloire, Martian Purity, Mask Off, On-Demand Sunburn, Profane Hieros Gamos, Rumor, Saraimu, Stay the Falling Sand, Tank, TLC, Troll the Pious |
| | 4 | Airborne Momentum, Copycat, Discipline Channeling, Half-Living Conductor, Hollow Leg, Juice Box, Red State, Short Circuit, Toxic Personality, Vitae MSG |
| | 5 | Awaken the Sleeper, Beast Mode, Da Bomb, Flowering Amaranth, Moment of Clarity, Saturn's Flux |
