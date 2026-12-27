# Account, chronicle and Storyteller screens

Mockups are in `mockups/`. Common states follow `look.md`.

## 1. Front page: `login.html`

Serves DoD-2, DoD-5, DoD-17.

- **Flow:** sign up, open the emailed link, log in. For a lost password: enter the email, open the link, choose a new one, log in. An expired or used link offers a new one. An unverified user is told so at login, with a button to send the link again.
- **Order:** login or sign-up form, then what the app is, then the way to the dice tray. The header links to the tray too.
- **Interaction:** two tabs with their own address. Sign-up asks for username, email, password and age 16 or older. "Keep me logged in" starts unticked.
- **Feedback:** a wrong login never says which part was wrong. Asking for a reset never says if the email is known. Sign-up errors stand below their field, with a count above.

## 2. Chronicles: `chronicles.html`

Serves DoD-7, DoD-10.

- **Flow:** create one, or open an invite link. A visitor logs in or signs up first, then returns to the invite. An expired, replaced or archived invite says that nothing happened, and to ask the Storyteller.
- **Order:** chronicles you run, with what waits for you. Then those you play in, with your character. Archived ones last.
- **Interaction:** each row opens the chronicle. Creating asks only for a name and the dice rules.
- **Feedback:** creating leads to the new chronicle with its invite link ready. Joining leads to "Send a character next".

## 3. Chronicle: `chronicle.html`

Serves DoD-3, DoD-4, DoD-7, DoD-8, DoD-9, DoD-10, DoD-11.

**Storyteller**

- **Flow:** approve what waits, or send it back with a reason. Invite, set rules, remove players, archive, delete. Approving fails if the player just took the character back.
- **Order:** "Waiting for you" (characters with XP from earlier play, XP spends, notices about leaving), then characters and players, invite link, shared notes, rules, and last archive and delete.
- **Interaction:** each rule is saved as soon as it changes. Approve, remove, archive, delete and a new invite link ask first. Deleting asks to type the name.
- **Feedback:** "Saved" stands beside the rule. A rule that was not saved jumps back, and the message names the rule that still counts.

**Player**

- **Flow:** choose a finished draft, send it, wait, then play. If it was sent back, read why, change it and send it again. A player can take a waiting character back, or leave.
- **Order:** your character with its next step, the rules, who is here, shared notes, leaving.
- **Interaction:** rules are text, not disabled controls. Leaving asks first and says what stays behind.
- **Feedback:** the badge and one sentence say what happens next. An archived chronicle says at the top that it is only to read.

## 4. Dashboard: `dashboard.html`

Serves DoD-3, DoD-9, DoD-12, DoD-18. Storyteller only.

- **Flow:** scan the cards, open one or two sheets, change a tracker or write a note while rolls arrive. If live updates stop, the log says "Not live" with the time of the last one. If a player changes the same tracker first, their value stays and a message says so.
- **Order:** cards (name, Health, Willpower, Hunger, Humanity, XP), then two sheets beside the log. In a sheet: trackers, Storyteller notes, traits, story and XP.
- **Interaction:** a card opens and closes its sheet. Opening a third replaces the one opened first. Each sheet scrolls by itself, so the log stays in view.
- **On phones:** three tabs: Characters, Sheets, Rolls. One sheet at a time, with a list to switch. From 768 wide, two sheets with the log below. From 1280, the log beside them.
- **Feedback:** new rolls carry a badge and do not move the focus. If one card fails, the others still work.

## 5. Homebrew: `homebrew.html`

Serves DoD-13.

- **Flow:** add an entry, edit it, or retire it. If a player picks an entry just after it was retired, it is not added and their other choices stay.
- **Order:** name, kind, dots, what it does, who has it, status. Retired entries last.
- **Interaction:** one form for adding and editing. It asks for the writer's own words, never book text. Retiring asks first and names the sheets that keep it. Players see no buttons.
- **Feedback:** a name that exists already is named below its field.

## 6. Map: `map.html`

Serves DoD-14. This is the small version, and the first cut if time runs short.

- **Flow:** approved characters are on the map by themselves. The Storyteller adds NPCs and factions, links them, and hides or shows each. If hiding fails, the message says that players still see it.
- **Order:** map, then the picked name with its links in words.
- **Interaction:** the app places the boxes, so nothing has to be dragged. Tapping a box shows its links. Hiding a box hides its links too. Links are sire, ally, enemy, debt and member of.
- **List:** a tab with the same links as sentences, such as "Aldous Fenn is the sire of ...", and the same buttons. It works by keyboard and screen reader.
- **On phones:** the whole map fits the width and the page scrolls down.
- **Feedback:** the Storyteller sees hidden parts dashed, with the word "hidden". The player's browser never receives them.

## 7. Account and contact: `account.html`

Serves DoD-15, DoD-16, DoD-17.

- **Flow:** download the data as one file. To delete: ask for the link, open it, log in, confirm. If that fails, the page says the account was not deleted. The contact form also works without an account.
- **Order:** login details, data, deletion, contact. A notice about a changed policy comes first, until it is closed.
- **Interaction:** deletion starts only here. The last page lists what goes and what stays, by name. In the contact form, an email is optional.
- **Feedback:** the download names characters with Storyteller notes, never the text. A contact message that was not sent stays in the field.

## Open questions

1. How long does an invite link work, and for how many people?
2. What happens to a chronicle when its Storyteller deletes the account?
3. Can an archived chronicle be opened again?
4. Does editing a homebrew entry change sheets that already have it? Can a retired one return?
5. Is hiding the difficulty a rule for the chronicle, a choice for each roll, or both?
6. Do new boxes and links on the map start hidden?
