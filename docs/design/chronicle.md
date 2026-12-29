# Account, chronicle and Storyteller screens

Mockups are in `mockups/`. Common states follow `look.md`.

## 1. Front page: `login.html`

Serves DoD-2, DoD-5, DoD-17.

- **Flow:** sign up, open the emailed link, log in. For a lost password: enter the email, open the link, choose a new one, log in. An expired or used link offers a new one. An unverified user is told so at login, with a button to send the link again.
- **Order:** login or sign-up form, then what the app is, then the way to the dice tray. The header links to the tray too. The tab key follows this order at every width. From 768, the text stands at the left, and the form at the right with the way to the tray below it.
- **Interaction:** two tabs with their own address. Sign-up asks for username, email, password and age 16 or older. "Keep me logged in" starts unticked.
- **Feedback:** a wrong login never says which part was wrong. Asking for a reset never says if the email is known. Sign-up errors stand below their field, with a count above.
- **When it goes wrong:** a slow login offers another try after 10 seconds. If it failed, the name typed stays. Empty or wrong fields are named below them. After too many tries, the page says how long to wait.

**Site password,** no mockup yet. Serves DoD-35. Before the front page, a page of its own asks for it: the name of the app, one sentence that this is a course project and that the password comes from the person who shared the address, one field with "Show", and "Go on". Below stand the legal links and "Contact". A wrong password says so below the field and keeps the focus there. After too many tries it says how long to wait. It never looks like the login, and says that this is not the password of an account.

## 2. Chronicles: `chronicles.html`

Serves DoD-7, DoD-10.

- **Flow:** create one, or open an invite link. A visitor logs in or signs up first, then returns to the invite. An expired, replaced or archived invite says that nothing happened, and to ask the Storyteller.
- **Order:** chronicles you run, with what waits for you. Then those you play in, with your character and its status. Archived ones last.
- **Interaction:** each row opens the chronicle. Creating asks only for a name and the dice rules, and has the tick "This chronicle has mature content". The words "Mature content" stand as a badge in the row, on the invite and on the chronicle's page. An invite to such a chronicle has a tick that must be set before "Join chronicle" works, with the reason beside the button.
- **Feedback:** creating leads to the new chronicle with its invite link ready. Joining leads to "Send a character next".
- **When it goes wrong:** slow shows grey shapes, then Try again. If the list failed, nothing is lost. An empty list explains joining and creating. A text that is not an invite link is named below the field.

## 3. Chronicle: `chronicle.html`

Serves DoD-3, DoD-4, DoD-7, DoD-8, DoD-9, DoD-10, DoD-11.

**Storyteller**

- **Flow:** approve what waits, or send it back with a reason. Invite, set rules, remove players, archive, delete. Approving fails if the player just took the character back.
- **Order:** "Waiting for you" (characters with XP from earlier play, then notices about spent XP and about leaving), then characters and players, invite link, shared notes, rules, and last archive and delete.
- **Interaction:** a rule is saved as soon as it changes. Only the dice rule asks first. Approve, send back, remove, archive, delete, a new invite link and turning it off ask first. Deleting asks to type the name.
- **Difficulty:** one rule with three choices. It is set only on this page. Below the dice rule, a link opens `dice-rules.html`, where single homebrew rules can be switched off. The roll log names both.
  - *Players see it:* the Storyteller sets difficulties in the app. "Hide it from players" starts off on each roll.
  - *Players see only that there is one:* the same, but the tick starts on. In both, the Storyteller can change it for one roll.
  - *Decided in play, at the table:* the app has no difficulty. The form and the buttons for it are gone from the dashboard and the roll log. Rolls show the net score, and people compare it themselves. It counts from the next roll. Older rolls keep their difficulty, and one that was set for a next roll is dropped.
- **Tabs on phones:** below 768, the page shows one part at a time. From 768 it has no tabs.
  - *Waiting (3):* "Waiting for you", with the number of things in it. Without any, the tab is left out.
  - *Players:* characters and players, the invite link. A new chronicle opens here, with the link first.
  - *Rules:* the rules at this table. Links from other pages that speak of a rule open it.
  - *More:* shared notes, archive and delete.
  - The page opens at the first tab each time, so nothing that waits is missed. An archived chronicle has only two parts and no tabs.
- **Players on phones:** one short row each: character, clan and player, status, and "Manage". Manage opens the sheet or removes the player, which still asks first. From 768, "Remove player" stands in the table.
- **XP and copies:** "Award XP" asks for the characters first, with a tick for each and "All". Nothing starts ticked. Then one amount and one reason. The button says for how many, such as "Award 3 XP to 4 characters". Players spend their XP as they please, and the Storyteller is told: "marrow bought Brawl 3 for 9 XP today at 21:40. 3 XP left." "Got it" acknowledges the notice and removes it. It does not decide anything: the dot counts at once. Several purchases for one character stand in one notice. A notice stays until someone acknowledges it, also if the purchase is undone. The Storyteller can undo a purchase or an award in `xp.html`. "Open copy" shows the sheet of someone who left, to read only.
- **Feedback:** "Saved" stands beside the rule. A rule that was not saved jumps back, and the message names the rule that still counts.

**Player**

- **Flow:** choose a finished draft, send it, wait, then play. If it was sent back, read why, change it and send it again. A player can take a waiting character back, or leave.
- **Order:** your character with its next step, the rules, who is here, shared notes, leaving.
- **Interaction:** rules are text, not disabled controls. Leaving asks first and says what stays behind.
- **Feedback:** the badge and one sentence say what happens next. An archived chronicle says at the top that it is only to read.
- **When it goes wrong:** slow and failed offer Try again. A new chronicle has no players, so the invite link comes first. An unfinished draft says what is missing, and cannot be sent.

## 4. Dashboard: `dashboard.html`

Serves DoD-3, DoD-9, DoD-12, DoD-18. Storyteller only.

- **Flow:** scan the cards, open one or two sheets, change a tracker or write a note while rolls arrive. If live updates stop, the log says "Not live" with the time of the last one. If a player changes the same tracker first, their value stays and a message says so.
- **Order:** a notice about spent XP with "Got it", then cards (name, Health, Willpower, Hunger, Humanity, XP), then two sheets beside the log. In a sheet, top to bottom: the name, who the character is (clan, generation and age, predator type, concept, sire, ambition, desire), trackers, Storyteller notes, traits, Blood Potency. Then separate areas: Weapons, Equipment, Convictions and touchstones, Appearance and history, XP. They are read-only here, and "Edit sheet" changes them. An empty area says so, such as "No weapons yet". The difficulty for the next roll stands above the log.
- **Interaction:** a card opens and closes its sheet. Opening a third replaces the one opened first. Each sheet scrolls by itself, so the log stays in view.
- **The Storyteller's edit:** "Edit sheet" opens the whole sheet for changes after approval. They cost no XP.
- **On phones:** three tabs: Characters, Sheets, Rolls. The difficulty form is in Rolls. One sheet at a time, with a list to switch. The story facts fold under the name, and the sheet stands behind the same five tabs as in [character.md](character.md): Trackers with the Storyteller notes, Attributes, Skills, Powers, More. Switching to another sheet keeps the tab, so one trait is quick to compare. The buttons below the sheet show in every tab. A message about a tracker stands above the tabs while another tab is open. Each card says "Open sheet", which goes to that sheet. Closing is only for wider screens. From 768 wide, two sheets with the log below. From 1280, the log beside them.
- **Feedback:** new rolls carry a badge and do not move the focus. If one card fails, the others still work.
- **When it goes wrong:** slow shows grey cards. A tracker that was not saved says so beside it. Without approved characters, a box leads to the chronicle. A difficulty needs a character first.

## 5. Homebrew: `homebrew.html`

Serves DoD-13.

- **Flow:** add an entry, edit it, or retire it. If a player picks an entry just after it was retired, it is not added and their other choices stay.
- **Order:** name, kind, dots, what it does, who has it, status. Retired entries last.
- **On phones:** a short entry: name, kind and dots on one line, what it does, then who has it beside the buttons. Only a retired entry carries a badge.
- **Dots:** the Storyteller ticks which numbers of dots exist, from 1 to 5. The form then shows one line for each ticked number: what it gives, and its dice. The two are separate, so 2 dots can give 1 die. For example, Harbour Paths has 1, 2 and 3 dots and gives +1, +2 or +3 dice at the docks. Silver tongue has only 2 and 4 dots, and gives +1 or +2 dice on Social rolls.
- **What counts:** only the line for the dots on the sheet. Lines are not added up.
- **Price:** all the dots, paid at once. Someone who takes the entry can start at any ticked number. Raising it goes to the next ticked number.
- **Dice:** a stepper from -5 to +5 for each line, starting at 0, and one field "When it applies". Players tick the entry when it fits.
- **Interaction:** one form for adding and editing. It asks for the writer's own words, never book text. Retiring asks first and names the sheets that keep it. Players see no buttons.
- **Feedback:** a name that exists already is named below its field.
- **When it goes wrong:** slow and failed offer Try again. If saving failed, the form keeps what was typed. An empty list says what homebrew is for. An entry without a name is not saved, and the field says why.

## 6. Map: `map.html`

Serves DoD-14. This is the small version, and the first cut if time runs short.

- **Flow:** approved characters are on the map by themselves. The Storyteller adds NPCs and factions, links them, and hides or shows each. If hiding fails, the message says that players still see it.
- **Order:** map, then the picked name with its links in words.
- **Interaction:** the app places the boxes, so nothing has to be dragged. Tapping a box shows its links. Hiding a box hides its links too. Links are sire, ally, enemy, debt and member of.
- **List:** a tab with the same links as sentences, such as "Aldous Fenn is the sire of ...", and the same buttons. It works by keyboard and screen reader.
- **On phones:** the whole map fits the width and the page scrolls down. With text enlarged so far that the names no longer fit, a line and a button lead to the list.
- **Feedback:** the Storyteller sees hidden parts dashed, with the word "hidden". The player's browser never receives them.
- **When it goes wrong:** slow and failed offer Try again. An empty map says that approved characters appear by themselves. An NPC needs a name.

## 7. Account and contact: `account.html`

Serves DoD-15, DoD-16, DoD-17.

- **Flow:** download the data as one file. To delete: ask for the link, open it, log in, confirm. If that fails, the page says the account was not deleted. The contact form also works without an account.
- **Order:** login details, data, deletion, contact. A notice about a changed policy comes first, until it is closed.
- **Interaction:** deletion starts only here. The last page lists what goes and what stays, by name. In the contact form, an email is optional, except for "my personal data" (DATA-77).
- **Feedback:** the download names characters with Storyteller notes, never the text. A contact message that was not sent stays in the field.
- **When it goes wrong:** a slow download can be left alone and is ready later. A failed one changes nothing. An empty message or missing topic is named below its field.

## 8. Story notes: no mockup yet

Serves DoD-25. Storyteller only. The rules are PERM-170 to PERM-181.

- **Flow:** write a note, link it to another, follow the links. "Story notes" stands after "Map" in the links of a chronicle, only for the Storyteller. The Storyteller notes on a sheet have a link "See links", which opens the note of that character.
- **Order:** "New note", search and the filter by kind, then two tabs, List and Graph, then the picked note: title, kind, text, links as sentences. From 1280, the picked note stands beside the list or graph.
- **Interaction:** "Link to a note" asks for the other note, then for a few words, which may stay empty. The sentence shows below while typing, with a button to turn its direction around. Tapping a box in the graph picks the note, and its neighbours stay. "Show all" leads back. Nothing has to be dragged.
- **Look:** boxes and lines as on the map. The kind stands as a word in the box, not only as a colour or shape. A character that left says "left".
- **On phones:** the list opens first. The graph fits the width and shows only the picked note with its neighbours, below each other. With enlarged text it gives way to the list, as the map does.
- **Feedback:** the page says "Only you can read these notes". "Saved" stands beside the note.
- **When it goes wrong:** slow and failed offer Try again. Without own notes, a box says what they are for, and characters are there already. A note without a title is not saved, and the field says why. In an archived chronicle everything can be read and nothing changed.

## 9. Tutorials: no mockup yet

Serves DoD-26. The rules are in [spec/tutorials.md](../spec/tutorials.md).

- **Flow:** the tutorial appears once, on the first page that fits. Go through it or close it. Later, "Tutorial" opens a menu of sections, and each opens from there.
- **Order:** in the dialog: its place, such as "2 of 6", the heading, the picture, the text, then Back, Next and Close. In the menu: the group for one's role, then the other.
- **Interaction:** the button stands in the top bar before the username, and in the side menu on phones. The menu is a list of links. Escape or a tap outside closes it.
- **On phones:** the dialog fills the width, and its buttons stay in view.
- **Feedback:** the first time, a line says where to find the tutorial again.
- **When it goes wrong:** a picture that does not load leaves its text. A tutorial that cannot open leaves the page as it is.

## 10. Snippets: no mockup yet

Serves DoD-29. The rules are PERM-182 to PERM-189.

- **Flow:** mark a part of a story note and press "Show players", which appears as soon as something is marked. Or write a new snippet. Pick the readers, check the preview, then show it. Players find it on the chronicle page under "From the Storyteller", above the shared notes.
- **Interaction:** the preview is the last step and stands in a frame with "Players will see exactly this". The button names the readers, such as "Show to marrow and nightowl".
- **Feedback:** the story note lists its snippets with readers and date, each with "Take back". Players get a notice "The Storyteller shows you something", with a link.
- **When it goes wrong:** if showing failed, the page says that no player sees it, and the text stays. If taking back failed, it says who can still read it.

**Reports and links.** Serves DoD-32. What the writer sees also serves DoD-36 (PERM-222). The rules are PERM-203 to PERM-211 and ARCH-66 to ARCH-68.

- **Report:** a small button below each text that someone else shared. It opens a form with a reason and an optional text. Afterwards the one who sent it reads "You reported this today. It is hidden until it was checked", and later "We checked your report and took action" or "We checked your report and found nothing that breaks the terms".
- **The writer** sees "This text was reported and is being checked. Nobody else can see it until then" on the text, in the same words for every reason. The decision with its reason comes as a notice.
- **Links** are underlined and end with a small arrow, and a screen reader says "leads to another site". The dialog has "Stay" as the safe choice. A form for text says "Links to other sites work. Pictures cannot be added".
- **When it goes wrong:** if a report was not sent, the page says so and keeps it.

**Blocked account.** Serves DoD-33. After the login, one page: "Your account is blocked", the reason, "Appeal", "Download my data" and "Delete my account". Deleting says that the address stays blocked. An appeal that waits shows its day. Calm words, no blame. A notice about a strike says what was removed, why, "Strike 1 of 3", what the third does, and has the button "Appeal".

## 11. Coterie page: no mockup yet

Serves DoD-31. The rules are PERM-190 to PERM-198.

- **Flow:** "Coterie" stands after "Roll log" in the links of a chronicle, for everyone in it. Add or change equipment and notes, or read what changed.
- **Order:** equipment, notes, then the history. On phones these are three tabs.
- **Interaction:** each item and note says who changed it last and when. "History" on it shows only its own lines. A line opens the old and the new text, below each other on phones, and "Bring back this version" asks first.
- **Look:** what was added and what was taken away carry the words "Added" and "Removed", not only a colour.
- **When it goes wrong:** if someone else saved first, both texts stand side by side. An empty page says that everyone in the chronicle can fill it.

## Open questions

1. How long does an invite link work, and for how many people?
2. What happens to a chronicle when its Storyteller deletes the account?
3. Can an archived chronicle be opened again?
4. Does editing a homebrew entry change sheets that already have it? Can a retired one return?
5. Do new boxes and links on the map start hidden?
6. If a player deletes the account, does a character that still waits for approval stay or go?
