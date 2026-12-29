# Accounts, chronicles and permissions

This file says who may do what, and what happens to things when people come and go. [data.md](data.md) says what is stored and for how long. [architecture.md](architecture.md) says how rules are enforced and how conflicts end. Screens and wording are in `docs/design/`.

Text after "[Open: ...]" is the recommended answer. It counts until the owner decides otherwise.

## 1. Words

| Word | Meaning |
| --- | --- |
| Visitor | Someone who entered the site password and is not logged in |
| Outsider | A logged-in user who is not in this chronicle and does not own the thing asked for. People who left or were removed are outsiders. So is the Storyteller of another chronicle |
| Player | A user who joined this chronicle. For things that belong to a person, "Own" means only that person, also outside any chronicle |
| Storyteller | The one user who created this chronicle |
| Draft, waiting, approved | The three states of a character. Only its owner sees a draft |
| Copy | A read-only picture of an approved sheet, kept by the Storyteller when it leaves the chronicle |
| Character without a player | An approved character that stayed after its player deleted the account |

- **PERM-1.** Each chronicle has exactly one Storyteller, and that never changes. The Storyteller cannot leave it or join it as a player.
- **PERM-2.** One account can be the Storyteller of some chronicles and a player in others.

### The site password

Serves DoD-35. The site is a course project, so it is not open to everyone. It is no account and gives no other right.

- **PERM-3.** One password is shared by everyone who may use the site. The person who runs the site gives it out. Without it, every page, request and live connection is refused, also for someone who is logged in, and the answer tells nothing about what stands behind it. An invite link gets the same page whether it works or not.
- **PERM-4.** Open without it: the page that asks for it, the privacy policy, data retention and removal, terms, the accessibility page, the contact form, the files these pages need, the address of ARCH-90, and the address of the daily job (ARCH-91), which only its own secret opens. Nothing else. A new page or request is closed until it is added to this list. The last two addresses are for machines and are no action of a person, so they have no row in section 4. A wrong secret gets a refusal, not the page of the password, so that the host shows the job as failed.
- **PERM-5.** The right password opens the site in this browser for 30 days, or until the password is changed. The cookie for it is signed by the server with a secret of its own and tied to the current password. The server checks both and the end each time, so one that is made up, changed or too old counts as none. Then the person goes on to the address they opened. An address outside the app leads to the front page instead. An emailed link is not used up before the password is entered. Logging out does not ask for it again.
- **PERM-6.** After 10 wrong tries from one network address within 15 minutes, that address waits 15 minutes. The right password does not help during the wait. Browsers that are open already are not affected. If the count of an address stays locked for over half a second, the try is not checked, and the person is asked to wait 5 seconds. So no wrong try goes uncounted. Right tries do not count, so a class behind one address can all come in, as long as fewer than 10 tries were wrong.
- **PERM-7.** The password has at least 16 characters and is made by chance. A shorter one counts as missing (PERM-8). It stands only in the settings of the host (ARCH-10), never in the repository, a page, an address, a log or a mail of the app. Once it is changed there and the app has started again with it, the site is closed in every browser until the new one is entered. Accounts and logins stay. Only the main address of the app is open to the public. The host closes the addresses of older and test versions, so none of them still takes an old password.
- **PERM-8.** The person who runs the site can switch the password off with a setting of its own. If the password is missing and that setting is not there, the app does not start. On one's own computer the example settings switch it off (ARCH-8).
- **PERM-9.** Every page asks search engines not to list it.

## 2. Accounts and login

Serves DoD-5.

### Signing up

- **PERM-10.** Sign-up asks for username, email, password and a tick for "I am 16 or older". Nothing else. Without the tick no account is made.
- **PERM-11.** A username has 3 to 24 characters: letters and digits of any language, and `-`, `_`, `.`. An `@` or a space is refused. Two usernames that differ only in capital letters count as the same. A taken one is refused by name. [Open: PERM-Q12]
- **PERM-12.** A password has at least 10 and at most 128 characters. Every character is allowed. It cannot equal the username or the email.
- **PERM-13.** If the email already belongs to an account, the page shows the same "Check your email" as for a new one. The mail then says that an account exists, with a link to log in or reset. No second account is made.
- **PERM-14.** Until the email is verified, nobody can log in to the account. The verification link works for 24 hours and once.
- **PERM-15.** A new link makes the older one of the same kind stop. It can be asked for once in 60 seconds. Asking for a verification link always gives the same answer, whether the email is unknown, waiting or verified.
- **PERM-16.** "Use another address" replaces the unverified email. It works only in the browser that signed up, and only before verification. The older link stops.
- **PERM-17.** An account that was not verified within 7 days is deleted. Its username and email are free again.

### Logging in

- **PERM-20.** Login takes the username or the email, in any capital letters, with the password.
- **PERM-21.** An unknown name and a wrong password get the same answer, and neither is faster in a way that shows which was wrong.
- **PERM-22.** The message "Verify your email first" appears only when the password was right.
- **PERM-23.** After 10 failed logins for one account from one network address within 15 minutes, that pair waits 15 minutes. A right password does not help during the wait. A password reset ends it. [Open: PERM-Q12]
- **PERM-24.** "Keep me logged in" starts unticked. Without it, the login ends when the browser closes, and on the server after 12 hours without use. With it, it ends after 30 days without use. [Open: PERM-Q12]
- **PERM-25.** Sign-up has no "Keep me logged in", because the first login comes after verification and asks for it there. [Open: PERM-Q12]
- **PERM-26.** "Log out" ends the login of this device on the server. Texts kept on the device for offline reading are removed.
- **PERM-27.** After login, the app returns only to an address inside the app, such as an invite. Any other return address leads to the chronicles list.

### Password

- **PERM-30.** Asking for a reset always gives the same answer, whether the email is known or not. The link works for 1 hour and once.
- **PERM-31.** Saving a new password through a reset ends every login of the account.
- **PERM-32.** Changing the password on the account page asks for the current one. It ends all other logins and keeps this one.
- **PERM-33.** Username and email cannot be changed in this version. A person can ask through the contact form. [Open: PERM-Q12]

### Deleting the account

Serves DoD-16.

- **PERM-40.** Steps: ask on the account page while logged in, open the emailed link, enter username or email and password again, confirm. The link works for 1 hour and once.
- **PERM-41.** The login must be of the account that asked for the link. Another account's login is refused as a wrong login, and nothing is deleted.
- **PERM-42.** The last page names: drafts, waiting characters and private notes that go, approved characters and shared notes that stay, and every chronicle this user runs. It shows how many players each of those has.
- **PERM-43.** Deletion happens completely or not at all. If it fails, nothing changed and the page says so.
- **PERM-44.** Afterwards every login of the account has ended, old email links do nothing, and login gives the same answer as an unknown name.

## 3. Chronicles

### Creating and inviting

- **PERM-50.** Any logged-in user can create a chronicle with a name and a choice of homebrew or default V5 dice. Homebrew means all five rules on. Difficulty starts at "Players see the difficulty and if they passed".
- **PERM-51.** A new chronicle has a working invite link at once.
- **PERM-52.** A chronicle has at most one working invite link. "Make a new link" stops the old one at once. "Turn off" leaves none. People who joined stay.
- **PERM-53.** A link works for 14 days after it was made, for any number of people. [Open: PERM-Q1]
- **PERM-54.** A link cannot be guessed. Only the Storyteller can read it in the app.
- **PERM-55.** A working link shows visitors and outsiders the chronicle's name, the Storyteller's username, the mark for mature content and what joining means. A link that expired, was replaced or turned off, or belongs to an archived chronicle shows no name.
- **PERM-56.** Opening a link changes nothing. Only "Join chronicle" does. Someone who is already in, or runs the chronicle, is told so and nothing changes.
- **PERM-57.** Joining makes the user a player. From then on they see the whole roll log, the map and the notes shared with everyone, also older ones.

### Mature content

Serves DoD-34.

- **PERM-58.** The Storyteller can mark a chronicle with "This chronicle has mature content", when creating it or later. It starts unticked. It can be changed at any time while the chronicle is not archived.
- **PERM-59.** The mark stands on the invite page, in the list of chronicles and on the chronicle's page, as the words "Mature content". Joining then has one more tick, "I know that this chronicle has mature content", without which nobody joins. When the mark is set later, every player gets a notice with a link to leaving. The mark only informs. It allows nothing that PERM-203 forbids. [Open: PERM-Q15]

### Characters in a chronicle

- **PERM-60.** A player has at most one waiting or approved character in a chronicle (CHAR-10).
- **PERM-61.** A character is in one chronicle at most. A finished draft can be sent to any chronicle its owner is in.
- **PERM-62.** The player can take a waiting character back. It becomes a draft and the Storyteller can no longer read it. No copy is made.
- **PERM-63.** A player can take an approved character back and stay in the chronicle, for example to play a new one. The first column of section 7 counts for it, with two differences: the membership stays, and shared notes stay shared (CHAR-69). [Open: CH9]
- **PERM-64.** If the Storyteller approves or sends back a character that is no longer waiting, nothing changes and the page says why.
- **PERM-65.** Sending back needs a reason. Only the owner of the character reads it. The character becomes a draft and stays marked for this chronicle.

### Leaving and removing

Serves DoD-10.

- **PERM-70.** A player can leave at any time, also an archived chronicle. The Storyteller can remove a player from a chronicle that is not archived.
- **PERM-71.** Both have the same effect, described in section 7. The person is an outsider at once, on every open page.
- **PERM-72.** After leaving, the Storyteller gets a notice. After a removal, the player reads that the Storyteller removed them, and which characters became drafts.
- **PERM-73.** A removed player can join again with a link that still works. The question before removing says so.
- **PERM-74.** The app never joins a copy and a returning character together. The player sends the draft again as a new character.

### Archive and delete

- **PERM-80.** An archived chronicle can be read by the same people as before. Every change is refused, also by direct request.
- **PERM-81.** These still work in an archived chronicle: leaving, deleting the chronicle, opening it again, no longer sharing one's own note or recap, closing a notice, taking back a snippet, reporting a text, deleting something of the coterie for good, deleting an account, the data download, and "Got it" on a notice.
- **PERM-82.** Archiving stops the invite link and turns waiting characters into drafts. [Open: PERM-Q3]
- **PERM-83.** The Storyteller can open an archived chronicle again. Members, characters and rules are as they were. Invite links stay off until a new one is made. [Open: PERM-Q3]
- **PERM-84.** Deleting asks to type the chronicle's name. Spaces at the ends and capital letters do not matter. The server checks the name too.

## 4. The permission table

Serves DoD-9. A tester tries each row by direct request, in each column.

**How to read it**

- **Yes:** allowed. **No:** refused. **Own:** allowed for the person's own things, refused for those of others.
- "When" names what must also be true. If it is not, the request is refused for everyone.
- **PERM-90.** A refused request changes nothing and sends no notice.
- **PERM-91.** A refusal is one of five, and never tells more:

| Answer | When |
| --- | --- |
| Site password first | It was not entered in this browser. The answer is the same for every address, also for one that does not exist |
| Log in first | A visitor asks for something that needs an account |
| Not found | An outsider asks for anything in a chronicle. Or a player makes any request of PERM-S6 to PERM-S9. Or a member, also the Storyteller, asks for a sheet, note, snippet, copy, recap or map part that the table does not let them read. A thing that does not exist gets exactly the same answer |
| Not allowed | A member asks for any other action that only someone else in the chronicle may do |
| Not possible now | The person has the right, but "When" is not met. The answer says why |

- **PERM-92.** An action that is in no row is refused.
- **PERM-94.** Before any row counts, the site password was entered. The exceptions are PERM-A20 and what PERM-4 lists.
- **PERM-93.** Every row that changes something in a chronicle also needs a chronicle that is not archived. PERM-81 lists the only exceptions.

### Public pages and accounts

| Id | Action | Visitor | Outsider | Player | Storyteller | When |
| --- | --- | --- | --- | --- | --- | --- |
| PERM-A1 | Read front page, privacy policy, data retention and removal, terms, accessibility page | Yes | Yes | Yes | Yes | |
| PERM-A2 | Open the contact form, send a contact message | Yes | Yes | Yes | Yes | Topic and message are filled in |
| PERM-A3 | Roll in the dice tray, with bonus dice and rerolls | Yes | Yes | Yes | Yes | |
| PERM-A4 | Read the dice rules in general | Yes | Yes | Yes | Yes | |
| PERM-A5 | Sign up | Yes | No | No | No | |
| PERM-A6 | Open a verification link, ask for a new one | Yes | Yes | Yes | Yes | |
| PERM-A7 | Replace an unverified email | Yes | No | No | No | PERM-16 |
| PERM-A8 | Log in | Yes | Yes | Yes | Yes | |
| PERM-A9 | Ask for a password reset, set a new password with its link | Yes | Yes | Yes | Yes | |
| PERM-A10 | Log out | No | Own | Own | Own | |
| PERM-A11 | See the account page with username and email | No | Own | Own | Own | |
| PERM-A12 | Change the password | No | Own | Own | Own | Current password is right |
| PERM-A13 | Make and save the data download | No | Own | Own | Own | |
| PERM-A19 | Save, export or print a text by someone else through the app | No | No | No | No | DATA-67 |
| PERM-A20 | Enter the site password | Yes | Yes | Yes | Yes | Also someone who has not entered it yet, PERM-6 |
| PERM-A14 | Ask for the deletion link | No | Own | Own | Own | |
| PERM-A15 | Delete the account | No | Own | Own | Own | PERM-40, PERM-41 |
| PERM-A16 | Close the notice about a changed policy | No | Own | Own | Own | |
| PERM-A17 | Open the tutorials and their menu | No | Yes | Yes | Yes | |
| PERM-A18 | Mark a tutorial as shown | No | Own | Own | Own | |

### Chronicles

| Id | Action | Visitor | Outsider | Player | Storyteller | When |
| --- | --- | --- | --- | --- | --- | --- |
| PERM-C1 | List chronicles one runs or plays in | No | Own | Own | Own | |
| PERM-C2 | Create a chronicle | No | Yes | Yes | Yes | Name is filled in |
| PERM-C3 | Open an invite link and see what it leads to | Yes | Yes | Yes | Yes | PERM-55 |
| PERM-C4 | Join through an invite link | No | Yes | No | No | The link works. With mature content: the tick of PERM-59 |
| PERM-C5 | Open the chronicle page | No | No | Yes | Yes | |
| PERM-C6 | See who is in it, by username | No | No | Yes | Yes | |
| PERM-C7 | See the list of players with their characters, clan and status | No | No | No | Yes | |
| PERM-C8 | See, copy, renew or turn off the invite link | No | No | No | Yes | |
| PERM-C9 | Read the rules of the chronicle: dice and difficulty | No | No | Yes | Yes | |
| PERM-C10 | Switch between homebrew and default V5 dice | No | No | No | Yes | |
| PERM-C11 | Switch single homebrew rules on or off | No | No | No | Yes | |
| PERM-C12 | Choose the difficulty rule | No | No | No | Yes | |
| PERM-C18 | Mark a chronicle as having mature content, or take the mark away | No | No | No | Yes | |
| PERM-C19 | See that mark | Yes | Yes | Yes | Yes | Visitor and outsider: with a working invite link |
| PERM-C20 | Read and close the notice about that mark | No | No | Own | No | |
| PERM-C13 | Leave | No | No | Yes | No | |
| PERM-C14 | Remove a player | No | No | No | Yes | |
| PERM-C15 | Archive | No | No | No | Yes | |
| PERM-C16 | Open an archived chronicle again | No | No | No | Yes | It is archived |
| PERM-C17 | Delete the chronicle | No | No | No | Yes | PERM-84 |

### Characters and sheets

| Id | Action | Visitor | Outsider | Player | Storyteller | When |
| --- | --- | --- | --- | --- | --- | --- |
| PERM-H1 | List one's characters | No | Own | Own | Own | |
| PERM-H2 | Create a character | No | Yes | Yes | Yes | |
| PERM-H3 | Read a draft | No | Own | Own | No | |
| PERM-H4 | Change a draft: every step, clear a step | No | Own | Own | No | Inside the creation limits |
| PERM-H5 | Delete a draft with its notes | No | Own | Own | No | [Open: PERM-Q11] |
| PERM-H6 | Send a draft for approval | No | No | Own | No | It is finished, and the sender is a player there |
| PERM-H7 | Read a waiting sheet | No | No | Own | Yes | |
| PERM-H8 | Change a waiting character | No | No | Own | No | Inside the creation limits |
| PERM-H9 | Take a waiting character back | No | No | Own | No | It is waiting |
| PERM-H22 | Take an approved character back without leaving | No | No | Own | No | It is approved. PERM-63 |
| PERM-H10 | Approve a character, with its XP from earlier play | No | No | No | Yes | It is waiting |
| PERM-H11 | Send a character back with a reason | No | No | No | Yes | It is waiting |
| PERM-H12 | Read an approved sheet | No | No | Own | Yes | |
| PERM-H13 | Change Health, Willpower, Hunger, Humanity and stains, and undo that | No | No | Own | Yes | Approved |
| PERM-H14 | Heal, roll a Rouse check, roll Remorse, accept the loss of Humanity | No | No | Own | Yes | Approved |
| PERM-H23 | Reset Willpower after a day's sleep | No | No | Own | Yes | Approved |
| PERM-H15 | Change concept, sire, ambition, desire, convictions, touchstones, appearance and history | No | No | Own | Yes | Approved |
| PERM-H16 | Add, change or remove weapons and equipment | No | No | Own | Yes | Approved |
| PERM-H17 | Change dots, specialties, powers, name, clan, generation, age or predator type, merits, backgrounds, flaws, Blood Potency or XP from earlier play, without XP, and undo that | No | No | No | Yes | Approved |
| PERM-H18 | Fill in a power that was left open for a Discipline dot one already has | No | No | Own | Yes | Approved |
| PERM-H19 | Read the copy of a sheet that left | No | No | No | Yes | |
| PERM-H20 | Change a copy | No | No | No | No | |
| PERM-H21 | Delete a copy, or a character without a player | No | No | No | Yes | [Open: PERM-Q11] |

### XP

| Id | Action | Visitor | Outsider | Player | Storyteller | When |
| --- | --- | --- | --- | --- | --- | --- |
| PERM-X1 | Read the XP left and the XP log | No | No | Own | Yes | Waiting or approved. The player also in a draft that has one |
| PERM-X2 | Buy something with XP | No | No | Own | No | Approved, enough XP, allowed next step |
| PERM-X3 | Award XP with a reason, to one or more characters | No | No | No | Yes | Approved |
| PERM-X4 | Undo a purchase or an award | No | No | No | Yes | Nothing was built on it |
| PERM-X5 | Read a notice about spent XP and press "Got it" | No | No | No | Yes | |

### Rolls and difficulty

| Id | Action | Visitor | Outsider | Player | Storyteller | When |
| --- | --- | --- | --- | --- | --- | --- |
| PERM-R1 | Practice roll from a sheet that is not approved | No | Own | Own | No | |
| PERM-R2 | Roll from an approved sheet | No | No | Own | Yes | Approved. The Storyteller also for a character without a player |
| PERM-R3 | Roll waiting bonus dice, reroll with Willpower | No | No | Own | Yes | The roll allows it |
| PERM-R4 | Read the roll log, also live | No | No | Yes | Yes | Rouse checks and Remorse only of one's own character. The Storyteller reads all |
| PERM-R5 | See a shown difficulty and if a roll passed | No | No | Yes | Yes | |
| PERM-R6 | See a hidden difficulty and if a roll passed | No | No | No | Yes | |
| PERM-R7 | Set or remove the difficulty for a character's next roll, hide or show it | No | No | No | Yes | Not decided at the table |
| PERM-R8 | Set, change or remove the difficulty of a roll in the log, hide or show it | No | No | No | Yes | Not decided at the table |
| PERM-R9 | Change or delete a roll in any other way | No | No | No | No | |
| PERM-R10 | Read and use the saved rolls of a character | No | Own | Own | Yes | The Storyteller: approved |
| PERM-R11 | Save, rename or delete a saved roll | No | Own | Own | No | |
| PERM-R12 | See the sessions in the log | No | No | Yes | Yes | |
| PERM-R13 | Start, end, rename or delete a session | No | No | No | Yes | |
| PERM-R14 | Write a recap, share it or stop | No | No | No | Yes | |
| PERM-R15 | Read a shared recap | No | No | Yes | Yes | |
| PERM-R16 | Read a recap that is not shared | No | No | No | Yes | |
| PERM-R17 | See what counts for a scene on a character | No | No | Own | Yes | Approved |
| PERM-R18 | Add a modifier for a scene, use an entry for the scene, remove what one added | No | No | Own | Yes | Approved |
| PERM-R19 | Remove what the Storyteller gave for a scene, end the scene | No | No | No | Yes | |

### Player notes

"Own" means the writer. Not even the Storyteller learns that a private note exists.

| Id | Action | Visitor | Outsider | Player | Storyteller | When |
| --- | --- | --- | --- | --- | --- | --- |
| PERM-N1 | Write, change or delete a note on one's character | No | Own | Own | No | |
| PERM-N2 | Read a note for only its writer | No | Own | Own | No | |
| PERM-N3 | Share a note with the Storyteller or with everyone, or stop | No | No | Own | No | To share: the character waits or is approved in this chronicle. To stop: also when it is a draft again and its player is still a member |
| PERM-N4 | Read a note for the writer and the Storyteller | No | No | Own | Yes | |
| PERM-N5 | Read a note for everyone in the chronicle | No | No | Yes | Yes | |

### Storyteller notes, dashboard and notices

| Id | Action | Visitor | Outsider | Player | Storyteller | When |
| --- | --- | --- | --- | --- | --- | --- |
| PERM-S1 | Read or write the Storyteller notes on a sheet | No | No | No | Yes | Read: approved, or a copy. Write: approved |
| PERM-S2 | Open the dashboard and get its data | No | No | No | Yes | |
| PERM-S3 | Read the list "Waiting for you" | No | No | No | Yes | |
| PERM-S4 | Press "Got it" on a notice that someone left | No | No | No | Yes | |
| PERM-S5 | Read and close a notice that one's character became a draft | No | Own | Own | Own | |
| PERM-S6 | Read, search and list story notes and their links, see the graph | No | No | No | Yes | |
| PERM-S7 | Write, change or delete a story note | No | No | No | Yes | Not the note that stands for an approved sheet or a copy (PERM-171). Its text follows PERM-S1 |
| PERM-S8 | Add, change or remove a link between story notes | No | No | No | Yes | Also to a copy |
| PERM-S9 | Write, change, show, take back or delete a snippet, see who reads it | No | No | No | Yes | |
| PERM-S10 | Read a snippet that is for everyone or for oneself | No | No | Yes | Yes | The Storyteller reads all |
| PERM-S11 | Read and close a notice about a snippet | No | No | Own | No | |
| PERM-S14 | Report a text that someone else wrote | No | No | Yes | Yes | One may read it, and it is one of PERM-205 |
| PERM-S15 | Read and close a notice about a report or a note hidden by hand (PERM-222), or about a decision on it | No | Own | Own | Own | |
| PERM-S16 | Decide on a report | No | No | No | No | Only the person who runs the site, outside the app. PERM-207 |
| PERM-S20 | Hide a shared note after a message, show it again or remove it | No | No | No | No | Only the person who runs the site, outside the app. PERM-222 |
| PERM-S17 | Give or take back a strike, block an account or lift that | No | No | No | No | Only the person who runs the site, outside the app. PERM-212 |
| PERM-S18 | Read why one's account is blocked, appeal | No | Own | Own | Own | It is blocked. Then only this row, PERM-A1 to PERM-A4, PERM-A6, PERM-A8 to PERM-A10 and PERM-A13 to PERM-A15 are allowed |
| PERM-S19 | Appeal a strike | No | Own | Own | Own | Once for each |

### Coterie page

| Id | Action | Visitor | Outsider | Player | Storyteller | When |
| --- | --- | --- | --- | --- | --- | --- |
| PERM-G1 | Read equipment, notes and history | No | No | Yes | Yes | |
| PERM-G2 | Add, change or remove an item or note, bring back an older version | No | No | Yes | Yes | |
| PERM-G3 | Delete an item or note for good | No | No | No | Yes | |
| PERM-G4 | Change or delete a line of the history in any other way | No | No | No | No | |

### Homebrew list

| Id | Action | Visitor | Outsider | Player | Storyteller | When |
| --- | --- | --- | --- | --- | --- | --- |
| PERM-B1 | Read the list, with what is retired | No | No | Yes | Yes | |
| PERM-B2 | See which sheets have an entry | No | No | No | Yes | |
| PERM-B3 | Add or change an entry | No | No | No | Yes | |
| PERM-B4 | Retire an entry, or bring it back | No | No | No | Yes | |
| PERM-B5 | Pick an entry for one's character | No | No | Own | No | Not retired. A draft for this chronicle, waiting in it, or approved and bought with XP |

### Map

| Id | Action | Visitor | Outsider | Player | Storyteller | When |
| --- | --- | --- | --- | --- | --- | --- |
| PERM-M1 | See the shown parts of the map and list | No | No | Yes | Yes | |
| PERM-M2 | See hidden boxes and links | No | No | No | Yes | |
| PERM-M3 | Add, rename or delete an NPC or faction | No | No | No | Yes | |
| PERM-M4 | Add a link | No | No | No | Yes | |
| PERM-M5 | Delete a link | No | No | No | Yes | [Open: PERM-Q11] |
| PERM-M6 | Hide or show a box or a link | No | No | No | Yes | |

## 5. What must never reach a browser

- **PERM-100.** Leaving something out on the page is not enough. The server's answer must not contain it, nor its id, its name, or a number that counts it.

| Id | Never sent | To |
| --- | --- | --- |
| PERM-101 | An email address | Anyone but its owner. The owner of the account sees it on the account page and in the download |
| PERM-102 | The text of Storyteller notes | Anyone but the Storyteller who wrote them. Their existence shows only in the download, see [data.md](data.md) |
| PERM-113 | A story note, a link between story notes, the words on it, or that any of these exist. The one exception is DATA-52 | Anyone but the Storyteller who wrote them |
| PERM-103 | A private note, or that it exists | Anyone but the writer |
| PERM-104 | A note for the Storyteller, or that it exists | Other players |
| PERM-105 | A sheet, its trackers, XP or status | Other players |
| PERM-106 | A hidden box, a hidden link, or a link to a hidden box | Players |
| PERM-116 | Who sent a report or a message that led to PERM-222, its free text and its exact time. That a report exists | The first three: the writer of what was reported, also not as "who set it" (ARCH-40). The last: everyone but the writer and the one who sent it |
| PERM-117 | The reason of a report, or of hiding a note by hand, before the writer gets the decision | The writer of the text |
| PERM-118 | What was done after a report: removal, strike, block, report to the authorities | The one who sent it |
| PERM-115 | A snippet, or that it exists | Players it is not for |
| PERM-114 | A recap that is not shared, or that it exists | Players |
| PERM-107 | A hidden difficulty, or if the roll passed. [dice.md](dice.md) says what players do receive | Players |
| PERM-108 | The invite link, "Waiting for you", and copies | Players |
| PERM-109 | The username of someone who deleted the account | Everyone |

- **PERM-110.** Live updates follow the same rules. If only a hidden thing changed, what a player's browser receives is the same as if nothing changed.
- **PERM-111.** Usernames are seen by people in the same chronicle. People outside see only the username of the Storyteller whose working invite link they have. There is no list, search or profile of users. That a username is taken shows at sign-up. [Open: PERM-Q6]
- **PERM-112.** What other players do learn about a character: its name and that it is on the map, and what its rolls show in the log, such as traits, dots, dice, result and the player's username. They learn nothing of its Rouse checks and Remorse rolls (DICE-79). The join page says that rolls are seen.

## 6. Storyteller notes, dashboard, map, story notes, snippets, reports and coterie page

- **PERM-120.** Each approved sheet has one text for Storyteller notes. The Storyteller saves it with a button. It moves to the copy when the character leaves.
- **PERM-121.** The dashboard has one card for each approved character, also for one without a player. It names the player. A card holds name, Health, Willpower, Hunger, Humanity with stains, and XP left. It opens at most two sheets. Serves DoD-12.

**The map, small version.** Serves DoD-14.

- **PERM-130.** Boxes are characters, NPCs and factions. Every approved character is a box by itself, shown to players from the start. It cannot be renamed or deleted on the map, only hidden.
- **PERM-131.** NPCs and factions have a name of 1 to 80 characters. Nothing else is stored about them.
- **PERM-132.** A link goes from one box to another box, and has one type: sire, ally, enemy, debt or member of. The same type between the same two boxes exists once. For ally and enemy the direction does not matter.
- **PERM-133.** NPCs, factions and links start hidden. The form has an unticked "Players can see this". [Open: PERM-Q4]
- **PERM-134.** A link is visible to players only if the link and both its boxes are shown. Hiding a box does not change the setting of its links: showing it again brings back only links that were shown themselves.
- **PERM-135.** Deleting an NPC or faction deletes its links. When a character leaves the chronicle, its box and links go too.
- **PERM-136.** Links to hidden boxes are never announced to players, for example as "2 links hidden".

**Story notes.** Serves DoD-25. These are the Storyteller's private notes about characters, places, events and anything else, linked as a knowledge graph. They are not the map: the map shows players who belongs together, and story notes are never shown to players.

- **PERM-170.** A story note has a title, one kind (character, place, event or other) and a text, which may be empty. Two notes may have the same title. Only the Storyteller of the chronicle can read it. The note itself cannot be shared. The Storyteller can show players a snippet, which is a text of its own (PERM-182).
- **PERM-171.** Every approved character and every copy is a story note by itself, of the kind character. Its title is the character's name, and its text is the Storyteller notes of that sheet (PERM-120). It is the same text in both places, never a second one. The title changes only on the sheet. The note cannot be deleted by itself. The text of a copy cannot be changed, but its links can. A waiting character is not a story note.
- **PERM-172.** A link goes from one story note to another, and never to itself. It can carry a few words of the Storyteller's own, such as "was killed at". Both notes show it, read in its direction: "Tomas Reyl, was killed at, Old Harbour". Without words, the direction does not matter.
- **PERM-173.** The same words from one note to the same other note exist once, and so does a link without words between two notes. Capitals and spaces around the words make no difference. A change that would make a second one is refused, and the page says that the link exists. Links with other words can stand beside them.
- **PERM-174.** An open story note lists all its links, and each leads to the other note. "Link to a note" searches the titles. If nothing fits, it can make the new note and the link together. Both are saved, or neither.
- **PERM-175.** The graph shows notes as boxes and links as lines with their words. The app places the boxes. It opens with all notes. Picking a note shows only that note and those linked to it directly, with a way back to all. On phones it shows only a picked note with those linked to it, and without one it asks to pick from the list. Notes can be filtered by kind. Notes without any link are shown too.
- **PERM-176.** The list is an equal way to all of this. It shows the notes with kind, title and number of links, and searches titles and texts. Links read as sentences. Everything the graph can do works there by keyboard and screen reader. Phones open the list first.
- **PERM-177.** Deleting a story note asks first, says how many links go with it, and deletes those links. The notes at their other ends stay.
- **PERM-178.** When a character leaves, the note of its copy takes over the text and all links, and says that the character left and when. If the same character comes back, it is a new note without links, because the app never joins the two (PERM-74). Deleting a copy, or a character without a player, deletes its note and links. The question says how many links go.
- **PERM-179.** A chronicle holds at most 500 story notes, not counting those of characters and copies, and 2,000 links. One more is refused with the reason.
- **PERM-180.** If a note was deleted while someone linked to it, no link is made and the page says why. What was typed stays. Two changes to the same note end as in ARCH-43, but for the note of a sheet the Storyteller picks one version and cannot keep both. For a link, the first change counts, and the words typed second stay in the page. If a character leaves meanwhile, a new link goes to the note of its copy. A change of its text is refused, the page says that the character left, and what was typed stays.
- **PERM-181.** Story notes, the map and the roll log do not change each other. An NPC on the map does not become a story note by itself. [Open: PERM-Q13]

**Snippets,** if time allows. Serves DoD-29. The Storyteller shows players a small part of what they know, such as a person they met or a letter they found.

- **PERM-182.** A snippet has a title and a text of its own. When a part of the text of a story note is marked, "Show players" appears beside it and starts a snippet with exactly that part. It also works by keyboard, and on a phone with the phone's own way to mark text. Without anything marked, the snippet starts empty. It never takes the rest of the note, its title, kind or links by itself. A snippet can also be written without a note.
- **PERM-183.** The Storyteller picks who reads it: everyone in the chronicle, or single players. Nobody starts ticked. Everyone includes players who join later. The last step shows the text exactly as players will see it, with the readers by name.
- **PERM-184.** Changing the story note later never changes the snippet. Changing the snippet, or giving it more readers, asks again with the same last step.
- **PERM-185.** Players read their snippets on the page of the chronicle under "From the Storyteller", newest first. They get a notice of a new one. A player cannot change, share or answer one, and does not learn that a snippet for others exists, nor who else reads one that is not for everyone. A change of its readers reaches no reader who stays, also not as a version or time. Nothing tells players that it came from a story note.
- **PERM-186.** Only the Storyteller sees, on the story note, which snippets came from it, for whom and since when. Deleting the note leaves its snippets as they are, and the question says so.
- **PERM-187.** The Storyteller can take a snippet back from one reader or from all, or delete it. It then disappears for them, with its notice, as for a recap (DICE-117). The question says that they may have read it already.
- **PERM-188.** A player who leaves no longer reads any. Someone who joins again reads those for everyone, but not those that were for them alone.
- **PERM-189.** A chronicle holds at most 500 snippets.

**Reports and blocked accounts,** if time allows, and always together. Serves DoD-32 and DoD-33. The app holds text only. It takes no images or other files (DATA-60). Until reports are built, the contact form is the way to report (DATA-82), and PERM-222 is the way to hide a note.

- **PERM-203. What is not allowed,** as text or behind a link: anything illegal, sexual content about minors, sexual images, gore that is real or looks real, hate, threats, private facts or photos of real people without their yes, book text, and works of others without permission. The report form, the terms and the forms for sharing name this list.
- **PERM-205. Report.** Each of these texts by someone else has a button "Report": a snippet, a shared recap, a shared note, and an item or note of the coterie. The form asks for a reason from the list of PERM-203 or "something else", and an optional text. It says who will read it. The one who sent it gets "Reported on" with the day, and later the answer of PERM-208. For a name, or anything else, the page points to the contact form.
- **PERM-206.** A reported text is held back at once. Only its writer still sees it, and reads "This text was reported and is being checked". That is the same for every reason, also in the data download, and says neither the reason nor who reported it. The writer gets the reason with the decision. The form always says "The writer may be able to tell that it was you", in the same words every time, so it does not show how many can read it. Other readers see it gone, without a message. On the coterie page everyone can change a text, so there the tool shows the history, and the strike goes to the account that first added the forbidden part, not to someone who only corrected it. Until the decision, the item or note and its lines in the history are left out for everyone but those who saved a version of it. No older version comes back by itself. A reported text cannot be changed until then. The writer can delete it or stop sharing it. A report covers the text and every copy of it in the chronicle, also a copy that stayed after its writer left (CHAR-69). The same text by the same account is held back too if it is shared again, while the report is open and after it was removed. What was decided as allowed is remembered for that version of the text, and reporting it again does not hold it back. [Open: PERM-Q14]
- **PERM-207.** Only the person who runs the site decides, nobody in the chronicle. They get a mail that names only the number of the report (DATA-66). The report has its own copy of the title and text, so nothing is lost if the text or the chronicle is deleted meanwhile. They look at it and decide with a tool on their own computer. The app has no page for this and no user with special rights. This is one more use of the tool that skips the checks (ARCH-5).
- **PERM-208.** Allowed: it is shown again to the same readers. Removed: the text goes for all other readers, with every copy, and on the coterie page with the versions that hold it. A player keeps their own private note. The writer gets a notice with the decision and the reason, and can appeal the strike (PERM-216). The one who reported gets one of two answers: "We checked your report and took action", or "We checked your report and found nothing that breaks the terms". The first never says what was done, and nothing about a strike, a block or a report to the authorities. Both name the contact form as the way to object.
- **PERM-209.** The report's copy of a removed text is kept for 30 days where only the person who runs the site can reach it, in case of an appeal, and longer while one is open. That of an allowed text is deleted by the next daily job. PERM-218 has a rule of its own.
- **PERM-210.** One account can send 10 reports in a day.
- **PERM-212. Three strikes.** Each time the person who runs the site decides that something broke the terms, the account that wrote it gets a strike. The notice of the decision says which one it is, such as "Strike 1 of 3", what the third does, and how to appeal. Several things that were made before the person was told of the last strike count as one. Strikes do not run out. The third strike blocks the account. The one exception is PERM-218, where the first time is enough. All this uses the same tool as in PERM-207 and works for every account, also after a message through the contact form. No page of the app can do it, and nobody in a chronicle can. A report made on purpose with a false reason can be a strike like any other. A report that was only mistaken never is.
- **PERM-213. A blocked account** cannot create, join or open any chronicle, also not one it ran or played in, and every login of it ends at once. Its snippets, shared recaps and shared notes are held back for everyone. Chronicles it runs become archived, so their players can read them and leave with their characters. In chronicles where it plays, the character and the membership stay as they are, and the Storyteller can roll for the character or remove the player. The Storyteller is not told of the block.
- **PERM-214.** The tool asks for a reason from the list of PERM-203 and for one sentence that the person will read. A mail says only that the account was blocked and where to read why.
- **PERM-215.** Logging in with the right password leads a blocked account to one page: the reason, "Appeal", "Download my data" without what was held back, and "Delete my account". The public pages, the dice tray and the contact form work as for everyone. A wrong password gets the same answer as always (PERM-21).
- **PERM-216. Appeal.** There is one appeal for each strike and one for the block, with a text of at most 1,000 characters. It is stored with the account, and the page shows that it waits or how it was decided. The person who runs the site decides it with the tool. If a strike is taken back, the account has one less, and with fewer than three it is no longer blocked: the login works in full, what was held back returns except what broke the terms, its chronicles can be opened again (PERM-83), and its address leaves the block list.
- **PERM-217. The block list.** The third strike puts the email on a list, as a keyed hash, so nobody can read the address from it. Capitals and a part after "+" make no difference. A blocked person can delete the account as in PERM-40 to PERM-44, and the address stays on the list. Signing up with it looks as always (PERM-13), but the mail says that this address cannot be used, and that an appeal is possible through the contact form. It stays there without an end, unless an appeal is accepted or the yearly check takes it off (PERM-221). The list stops the same address, not the same person with a new one, and the app does not claim more.
- **PERM-218. Sexual content about minors.** This holds for a text and for a link to such an image. A report with this reason holds the text back at once, as every report does. Nothing else happens to the account before a person has looked, so a false report can neither silence someone nor take a chronicle away. The mail to the person who runs the site says that this report is urgent. A text that was already decided as allowed is not held back again. The tool shows links as text that cannot be opened, and says not to open them. The person who runs the site reads the text and never opens the link. If the report is credible, they call [105](https://www.gov.il/en/departments/Units/105_call_center), the Israeli line for harm to minors online, without trying to prove it first. If someone is in danger now, they call the police at 100. They tell the text, the link, the random id of the account, and when the text was last saved and when it was reported, both in UTC. They ask how long to keep the report's copy, and when the writer may be told of the decision. Until 105 answers, the copy stays locked and is not deleted by itself. The notices of the decision to both sides, also in the data download, wait until 105 says that the writer may be told. Until then both read that the text is being checked. If the text itself leaves no doubt, or once the authority confirms it, the account is blocked and its address goes on the list the first time. The block comes at once. Until 105 says that the writer may be told, the mail, the page of the blocked account and the data download say only that it is blocked and that the reason follows. A message through the contact form about such content leads to the same call and is kept like the report's copy.
- **PERM-219.** The tool keeps a list of its decisions outside the database: day, number, reason, random id of the account, its strikes, blocked or not, the hashes of the block list, the day each was last checked and the note why it stays (PERM-221). It holds no text, name or address. After a backup is put back, the tool applies this list again before the app opens.
- **PERM-220.** If someone deletes an account with one or two strikes, a keyed hash of the address keeps their number for 1 year, so that a new account with it starts there. An open report is still decided, and its strike counts in the same way. [Open: DATA-Q5]
- **PERM-221. Yearly check of the block list.** Once a year, the tool shows the person who runs the site each entry whose account was deleted, that is older than a year and was not checked in the last year, with its day and the reason from the list of PERM-219. An entry from PERM-218 stays. Any other goes, unless the person notes why a return would probably harm someone. The line of an entry that goes also leaves the list of PERM-219, so a backup does not bring it back. While a blocked account exists, only an appeal lifts its block (PERM-216). Without a check, nothing goes by itself, and the tool says at each start that one is due.
- **PERM-222. Hiding a note by hand.** This serves DoD-36 and is built together with shared notes, also when reports (DoD-32) are not. After a message through the contact form, the person who runs the site enters the username of the writer, or the name of the chronicle or character, in the tool of PERM-207. It lists the titles of the shared notes that fit, also of those whose writer left or has no account any more (CHAR-69), and shows the text of one only when it is chosen, with links as text that cannot be opened. "Hide" holds the note back as in PERM-206, with every copy that stayed (CHAR-69), and keeps a copy of title and text. The tool then offers "Show again" and "Remove", which work as in PERM-208, and for sexual content about minors the steps of PERM-218. Until blocked accounts (DoD-33) are built, nobody gets a strike or a block, and a decision has no appeal but the contact form. Without an account of the writer, nobody gets a notice. The writer never learns who sent the message or what it said. The tool keeps the random id of each note it hid or removed, with the day and the state, outside the database. After a backup is put back, it applies this list before the app opens. If the message had an email, the person answers with one of the two sentences of PERM-208. Once reports are built, the same tool serves both.
- **PERM-211.** A visitor or outsider who knows of something forbidden uses the contact form (DATA-82).

**The coterie page,** if time allows. Serves DoD-31. Equipment and notes that belong to the whole group. A chronicle has one.

- **PERM-190.** Every player in the chronicle and the Storyteller can read all of it, and add, change and remove equipment and notes. The page says so above each form.
- **PERM-191.** An item has a name, how many (CHAR-36), who carries it as a short text, and a note. It stays apart from the equipment on sheets and changes no roll.
- **PERM-192.** A note of the coterie has a title and a text. It is not a player note: it has no single owner and can never be made private. A new note says "Everyone in the chronicle can read and change this".
- **PERM-193.** Each saved change has a line in the history: who, when, which item or note, and what it was before and after. Adding and removing are lines too. For a note, the old and the new version can be read in full. Everyone who can read the page reads the history, newest first.
- **PERM-194.** Nobody can change a line of the history. Anyone who can change the page can bring back an older version of a note or item, or one that was removed. That is a new change with its own line.
- **PERM-195.** The Storyteller can delete an item or note for good, with every version of it. Its lines in the history stay with who, when and what was done, but without title and text. The same happens to a line when its versions go by age. This is the way to remove something that should never have been written there.
- **PERM-196.** The history keeps the newest 50 versions of each note and item. Older ones go by themselves, but never one younger than 90 days, so nobody can push a text out by saving many times. One account can save 60 changes in an hour here.
- **PERM-197.** The page holds at most 100 items and 100 notes. Things that were removed do not count. One removed for 90 days goes for good.
- **PERM-198.** Conflicts end as in ARCH-43 for the text of a note and as in ARCH-42 for everything else. The change that was saved first counts.

## 7. What happens to everything

"Name removed" means: where a username stood, the app says "a former player".

| Thing | Player leaves or is removed | Player deletes the account | Chronicle is archived | Chronicle is deleted |
| --- | --- | --- | --- | --- |
| **PERM-140** Membership | Ends | Ends | Stays | Ends |
| **PERM-141** Draft | Stays with its owner, no longer marked for this chronicle | Deleted | Stays, no longer marked for it | Stays, no longer marked for it |
| **PERM-142** Waiting character | Becomes a draft. No copy | Deleted. The Storyteller gets a notice [Open: CH16] | Becomes a draft [Open: PERM-Q3] | Becomes a draft |
| **PERM-143** Approved character | Becomes a draft of the player. The Storyteller gets a copy as it was at that moment, and a notice unless they removed the player themselves | Stays approved, without a player. Name removed. The Storyteller gets a notice | Stays, read-only | Becomes a draft of its player. One without a player is deleted |
| **PERM-144** XP balance and log | Go along with the draft. The copy keeps them as they were | Stay with the character, name removed | Read-only | Go along with the draft |
| **PERM-145** Copy from earlier | Stays | Stays, name removed | Read-only | Deleted |
| **PERM-146** Private note | Goes along with the draft | Deleted | Read-only | Goes along with the draft |
| **PERM-147** Shared note | A copy of the text stays for the same readers, and no longer changes. The writer keeps the note, now private [Open: CH14] | Stays for the same readers, name removed | Read-only | The writer keeps the note, now private. Copies are deleted |
| **PERM-148** Rolls in the log | Stay, with character name and username | Stay with the character name, username removed | Read-only | Deleted |
| **PERM-149** Storyteller notes, and the links of a character's story note | Move to the copy | Stay | Read-only | Deleted |
| **PERM-156** Other story notes and their links | Stay | Stay | Read-only | Deleted |
| **PERM-166** Reports, and notes hidden by hand (PERM-222) | Stay. The one who reported still gets the answer of PERM-208 | Stay, name removed | Reporting still works | Go on with their copy of the text, and notices about them stay |
| **PERM-159** Snippets | Stay. This player no longer reads them. One that was for this player alone stays with the Storyteller | The same, name removed | Read-only | Deleted |
| **PERM-164** Equipment, notes and history of the coterie | Stay, with the username in the history | Stay, name removed | Read-only | Deleted |
| **PERM-165** What counts for a scene | Dropped | Stays | Dropped | Dropped |
| **PERM-157** Sessions and recaps | Stay | Stay | Read-only. A running session ends | Deleted |
| **PERM-158** Saved rolls of a character | Go along with the draft | Stay with an approved character | Read-only | Go along with the draft |
| **PERM-150** Character's box and links on the map | Go | Stay | Read-only | Deleted |
| **PERM-151** Homebrew list, NPCs, factions, rules | Stay | Stay | Read-only | Deleted |
| **PERM-152** Homebrew entry on a sheet | Stays on the draft with its text and dice | Stays | Read-only | Stays on the draft with its text and dice |
| **PERM-153** Difficulty set for a next roll | Dropped | Stays | Dropped | Deleted |
| **PERM-154** Notices | Waiting ones stay | Stay, name removed | Can still be acknowledged | Deleted |
| **PERM-155** Invite link | No change | No change | Stops | Stops |

- **PERM-160. A Storyteller deletes the account.** Every chronicle this user runs is deleted, archived ones too, exactly as in the last column. The deletion page names each one and says it cannot be handed over. Players find their characters as drafts, with a notice that the chronicle no longer exists. For chronicles where the user is a player, the second column counts. [Open: PERM-Q2]
- **PERM-161.** Each change in this table happens completely or not at all.
- **PERM-162.** A notice to a player whose character became a draft names the character, the chronicle and the cause: you left, you were removed, the chronicle was deleted, or it was archived.
- **PERM-163.** The leave question says that shared notes stay readable as they are now. Someone who does not want that stops sharing first.

## 8. Open questions

Questions with ids that start with "CH" are in [characters.md](characters.md).

| Id | Question | Counts until decided | Depends on it |
| --- | --- | --- | --- |
| PERM-Q1 | How long does an invite link work, and for how many people? | 14 days, any number. Matches the date in the mockup | PERM-53 |
| PERM-Q2 | What happens to a chronicle when its Storyteller deletes the account? | It is deleted, and players keep their characters as drafts | PERM-42, PERM-160 |
| PERM-Q3 | Can an archived chronicle be opened again? What becomes of characters that wait when it is archived? | Yes, by the Storyteller. Waiting characters become drafts | PERM-82, PERM-83, PERM-142 |
| PERM-Q4 | Do new NPCs, factions and links on the map start hidden? | Yes. A secret shown by mistake cannot be taken back | PERM-133 |
| PERM-Q6 | Who sees usernames? | Only people in the same chronicle, and whoever holds a working invite sees the Storyteller's | PERM-111 |
| PERM-Q11 | May the app get three small buttons the design lacks: delete a draft, delete a copy or a character without a player, delete a link on the map? | Yes. Without them these things can never be removed | PERM-H5, PERM-H21, PERM-M5 |
| PERM-Q12 | Are the login details right: username form, 10 tries then 15 minutes, 12 hours and 30 days, no change of username or email, no "Keep me logged in" at sign-up? | As written | PERM-11, PERM-23 to PERM-25, PERM-33 |
| PERM-Q13 | Should an NPC or faction from the map also be a story note by itself, as characters are? | No. The map is the first promised part to be cut, and what is on it can be shown to players. Keeping the two apart means that a private note never hangs on something players see | PERM-181 |
| PERM-Q14 | Is a reported text hidden from its readers until the decision? | Yes. The person who runs the site can be away for days, and a wrong report costs less than a forbidden text or link that stays | PERM-206 |
| PERM-Q15 | Must people confirm that they are 18 to join a chronicle with mature content? | No, they confirm that they know of it. Everyone confirmed 16 at sign-up, and PERM-203 holds everywhere. If the owner wants 18, the tick says so and its day is stored | PERM-59 |
