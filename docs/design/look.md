# Look: V5 Table

The live version of this file is `mockups/shared.html`. Every screen uses its parts and adds as little of its own as it can.

## Audience and feel

Players and Storytellers use this in a dark room, in the middle of a story, often with one thumb. It feels like a well-kept old book by candlelight: dark, sharp and calm, with red only where blood matters.

## Colour

| Role | Value | On night | On panel | Use |
| --- | --- | --- | --- | --- |
| night | `#0c0c0e` | | | Page |
| panel | `#26262b` | 1.30 | | Raised areas, hover |
| line | `#3a3a40` | 1.73 | 1.33 | Lines between rows. Decoration only |
| edge | `#7c7c85` | 4.73 | 3.64 | Borders of fields |
| bone | `#f4f4f2` | 17.75 | 13.67 | Text, buttons, focus |
| ash | `#b4b4ba` | 9.47 | 7.30 | Secondary and disabled text |
| blood | `#c4142a` | 3.24 | 2.50 | Hunger, selection, errors, bestial and messy |
| wound | `#4a0d16` | 1.27 | | Only behind a failure, with a blood border |
| gold | `#e6b450` | 10.25 | 7.89 | Only for crits |

- On blood, only bone text: 5.48. Ash reaches 2.92 there, so never use it.
- On bone, only night text: 17.75. On gold, only night text: 10.25. On wound, only bone text: 14.02.
- Blood is a fill or a border, never text. On panel, blood needs a bone border.
- Text needs 4.5, borders and controls 3.
- Red always comes with a second sign: a word, an icon, a tick or a shape.
- There is no green. Gold is only for crits, so it stays rare.

## Type

Grenze 700 for titles, results and the roll button. Alegreya Sans 400 and 700 for everything else. Without them, a local serif and sans take over.

| Step | Size | Use |
| --- | --- | --- |
| Title | 40 to 64px, with the width | One for each page |
| Section | 32px, Grenze | Main parts of a page |
| Large | 22px, bold | Small headings, names in lists |
| Body | 18px | Text, fields, buttons |
| Small | 16px | Times, hints, badges. Nothing smaller |

Numbers are lining figures, so they stand level. Sentence case everywhere.

Headings go down one level at a time, also when a part looks small. The level says where a part belongs, and the step says how large it looks.

## Space, borders, shape

- Space goes in steps of 4px: 4, 8, 12, 16, 24, 32, 48.
- Corners are square. Borders are 2px. No shadows, no gradients.
- A bone line under a section heading, a faint line between rows. A list right below a heading has no line of its own at the top.
- Boxes only around things that belong together, such as the roll panel.

## Focus and touch

- The tab key follows what is seen, at every width. Never change the order with CSS alone.
- Focus is a 3px bone outline, 3px outside the part. It sits inside where parts touch each other. On bone it is night.
- Nothing that floats may cover the focused part.
- Touch targets are at least 44 by 44px. Links inside a sentence are the exception. With a mouse on a wide screen, dots and boxes may be narrower.

## Widths

| From | Layout |
| --- | --- |
| Below 19 times the size of the text, such as 130% to 200% text on a phone | Everything goes below each other: tabs of a page, buttons, prices, dots under their name. 3 dice in a row. The creation count no longer stays in view. The map gives way to its list |
| 360 | One column. Side menu. Table rows become blocks with a label on each line, or short rows where the words need no label. 5 dice in a row |
| 768 | Two columns. Top bar |
| 1280 | Up to three columns, or a page with a panel beside it |

No page scrolls sideways, also when text is enlarged to 200%. Lines break or parts move down, and nothing is cut off. Dice go up to 8 in a row where they fit. After two rows, rows get numbers and the page grows.

## Navigation

- Top bar, in order: V5 Table, Characters, Chronicles, Dice tray, then Privacy policy, Tutorial, the username and Log out. Tutorial is a button with a menu. The creation pages do not have it.
- Phones show the name and a Menu button. The menu slides in from the right with the same links. Close, Escape or a tap outside closes it.
- Visitors see Dice tray and Log in, without a menu. Before the site password is entered, the top bar shows only V5 Table.
- Characters and chronicles are separate pages.
- Every page ends with the logo, Paradox's notice once, and the legal links.

## Shared parts

| Part | States and rules |
| --- | --- |
| Button | Normal, hover, pressed, focus, busy, disabled. One filled button for each area. Red fill only for steps that destroy or leave something |
| Field | Empty, filled, focus, error, disabled. Label above, hint or error below. Never only a placeholder |
| Checkbox, radio | Off, on, disabled. Nothing starts ticked in a roll |
| Bar at the bottom | Always in view, at every width. On the sheet and in the roll panel: the pool or the difficulty, the button to roll, and why it is off. In Spend XP: the XP left |
| Stepper | Normal, at a limit, typing, disabled. The number can be typed. A limit stops one button, not both |
| Dots | Filled, empty, above the limit (dashed). Tap the last filled dot to lower it |
| Trait row | Normal, hover, picked (red with a tick), unavailable |
| Tracker box | Empty, slash for superficial, cross for aggravated, full, hunger (red square in a frame) |
| Status badge | Draft is dashed, Waiting is outlined, Approved is filled. Also Archived, Homebrew, New, Mature content |
| Message | Error, success, info, offline. Icon, sentence, then the button that helps |
| Tabs | Normal, hover, focus, selected, disabled. Two to four. Two in a row on phones when there are four. The parts of a sheet and of the chronicle page have up to five small tabs, in one row where they fit, see [character.md](character.md) and [chronicle.md](chronicle.md) |
| Dialog | Question as heading, what happens, then the safe choice before the other. Focus starts on the safe choice. The page behind keeps its width |
| List, table | Normal, hover, focus. Name first, status last |
| Die | Eight faces. Normal, rolling, can be picked, picked, cannot be picked |
| Result | Icon and word, then the net score, then counts, then dice. Six looks, described below |
| Log entry | Who and result, what made the pool, dice, then time, roller and ruleset. New ones carry a badge |

**Dice.** Hunger dice are red and filled, without an outline. Normal dice are black with a bone outline. The fill and the outline still show in grey. The owner approved these drawings. Do not change them. In default V5, a normal 1 uses the blank face. Each die has a text name, such as "Hunger die, skull".

**Results.** Failure and bestial are red, and bestial is the loudest thing on the page.

| Result | Colour | Icon and frame |
| --- | --- | --- |
| Success | Bone | Tick, no frame |
| Clean crit | Gold | Star, no frame |
| Messy crit | Gold with blood | Fangs on a red tile, thick red frame |
| Minor success: a crit below the difficulty | Panel grey with a gold frame | Star, thin gold frame. Second line: "The Storyteller decides" |
| Failure | Wound, the dark red | Cross, thin red frame |
| Bestial failure | Blood, the bright red | Large skull, larger word, thick bone frame, more height |
| Net score only | Panel grey | No icon. A small flag names a crit |

A bestial roll with a crit looks bestial and names the crit in its second line. Each look has its own icon, word and frame, so it also works without colour.

**Hidden difficulty.** Players read "difficulty hidden" and "Pass not shown". The net score stays. Nothing may hint at the answer, also not a colour.

## How states look

| State | What people see |
| --- | --- |
| Loading | Grey shapes where the content comes. After 10 seconds, a message with Try again |
| Rolling, saving | The button keeps its place, shows a ring and says what it does |
| Empty | Dashed box: what is missing, why, and one button |
| Failed | Red message at the place it went wrong. It stays until solved. What was typed stays too |
| Saved | A tick and "Saved" next to what changed |
| Disabled | Dashed border and ash text, with the reason beside it. It keeps its place and its focus |
| Offline | A bar that stays at the top. The page can still be read. Rolling and saving are disabled |

Screen readers hear errors at once, and results and "Saved" when they are done speaking.

## Motion

- Dice tumble while the server rolls, then land in 0.3 seconds.
- The side menu slides in 0.2 seconds. Loading shapes breathe.
- Nothing else moves. With reduced motion, everything appears at once.

## Right-to-left text

- The app is in English and reads left to right. What people type may not be.
- Fields and texts people wrote get `dir="auto"`. Names inside our own text go in `<bdi>`.
- Long names wrap. They are never cut in lists or logs, only in the top bar.

## Wording

Short, plain and calm. Say what happened, then what to do. No jokes in errors, and no blame. Use the game's words for the game, and plain words for the app.

| Write | Not |
| --- | --- |
| "Your changes were not saved. Try again." | "Oops! Something went wrong." |
| "Pick an attribute first." | "Invalid selection" |
| "No rolls yet. Approved characters roll from their sheet." | "No data" |
| "Not enough XP. This dot costs 9, and you have 6." | "Error: limit exceeded" |
