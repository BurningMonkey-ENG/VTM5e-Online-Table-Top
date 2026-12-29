# Data and privacy

This file says what the app stores, why, who sees it and for how long. [permissions.md](permissions.md) says who may do what, and what happens to things when people leave. The fields of a roll are in [dice.md](dice.md), those of a sheet in the character specification.

Serves DoD-15, DoD-16, DoD-17. This is a baseline, not legal advice.

Text after "[Open: ...]" is the recommended answer. It counts until the owner decides otherwise.

## 1. What is stored and how it relates

| Id | Thing | Belongs to | Holds |
| --- | --- | --- | --- |
| DATA-1 | Account | | Username, email, whether it is verified, password as a hash, day of sign-up, day the age was confirmed, strikes with reason and day, blocked or not with the reason, appeals with their text and decision, version of the policy notice that was closed, which of the two tutorials were shown |
| DATA-2 | Login | One account | A secret key as a hash, start, last use, end |
| DATA-3 | Email link | One account | Its purpose, a hash, its end, whether it was used |
| DATA-4 | Chronicle | One Storyteller account | Name, dice rules, difficulty rule, mature content or not, active or archived, dates |
| DATA-5 | Membership | One account and one chronicle | Day of joining. Each pair exists once |
| DATA-6 | Invite link | One chronicle | The link, when it was made, when it ends |
| DATA-7 | Character | One account or none, and one chronicle or none | The sheet, state, chronicle it is marked for, reason it was sent back, version, who last changed each tracker and when, saved rolls with their names, and what C-29 needs to recognise a sheet that was approved before |
| DATA-8 | XP line | One character | Who, when, what, change, balance, undone or not |
| DATA-9 | Roll | One chronicle and one character | What made the pool, the weapon, dice, rerolls, rules used, difficulty and whether it is hidden, who rolled, when |
| DATA-10 | Player note | One character and its writer | Title, text, readers, dates, version |
| DATA-11 | Shared note left behind | One chronicle | The text, readers and character name of a note whose writer left |
| DATA-12 | Storyteller notes | One character or copy, and the Storyteller | One text |
| DATA-13 | Copy of a sheet | One chronicle | The sheet, XP log, player's username, day |
| DATA-14 | Homebrew entry | One chronicle | Name, kind, text and dice for each number of dots, retired or not |
| DATA-15 | Map box and link | One chronicle | Name and kind, or type and two ends. Hidden or shown |
| DATA-16 | Notice | One account | What happened, to whom, when, acknowledged or not |
| DATA-17 | Contact message | Nobody | Topic, text, optional email, date, day it was forwarded, and whether it must stay longer (PERM-218) |
| DATA-18 | Counter against abuse | Nobody | One row for each try that counts: a keyed hash of the network address or name, and its end |
| DATA-19 | Mark of a request | One account | An id that stops a request from counting twice, and its answer. See [architecture.md](architecture.md) |
| DATA-23 | Story note | One chronicle | Kind, title, text, dates, version. For an approved character or a copy nothing is stored twice: its text is DATA-12 |
| DATA-24 | Link between story notes | One chronicle | Its two ends, the words on it, version |
| DATA-25 | Session | One chronicle | Number, name, start, end, version. The recap, whether it is shared, and a version of its own that players never receive while it is not shared |
| DATA-26 | Snippet | One chronicle | Title, text, the story note it came from, dates, version. Its readers, with a version and dates of their own that players never receive |
| DATA-27 | Item or note of the coterie | One chronicle | Its fields, version, removed or not |
| DATA-28 | Line in the history of the coterie | One item or note, or none after it was deleted for good | Who, when, what was done, the version before and after |
| DATA-29 | What counts for a scene | One character | Name, dice, which rolls, who added it. Or the entry of the sheet that is used |
| DATA-101 | Report | One text, its writer, and the account that sent the report | Reason, free text, a copy of the reported title and text, when that text was last saved, time of the report, decision with its reason and day |
| DATA-109 | Note hidden by hand | One shared note and its writer | A copy of title and text, when it was last saved, when it was hidden, the reason, the decision and its day |
| DATA-104 | Entry on the block list | Nobody | A keyed hash of the email, the day it was added |
| DATA-106 | Strikes of a deleted account | Nobody | A keyed hash of the email, the number, the day it ends |
| DATA-108 | List of decisions, kept by the tool outside the database | Nobody | What PERM-219 and PERM-222 name |

- **DATA-20.** Practice rolls and rolls in the tray are never stored.
- **DATA-21.** A character has no chronicle, or exactly one. Only a waiting or approved character counts as being in it.
- **DATA-22.** An approved character without a player has no account. No trace of the old account is left on it.

## 2. Personal data

People may type personal things in any free text. So free texts count as personal data of their writer.

"Download" and "Deletion" say whether the data download holds it, and whether deleting the account removes it.

| Id | Data | Why | Who sees it | How long | Risk if it leaks | Download | Deletion |
| --- | --- | --- | --- | --- | --- | --- | --- |
| DATA-30 | Username | To log in, and so others know who plays | People in the same chronicle. See PERM-111 | Until the account is deleted | Links a person to their play, if they use the name elsewhere | Yes | Yes |
| DATA-31 | Email | Login, verification, new password, deletion | Only the person | Until the account is deleted | Spam, false mails, link to a real person | Yes | Yes |
| DATA-32 | Password, only as a hash | Login | Nobody | Until it is changed or the account is deleted | Someone could guess weak passwords | No, the file says that one exists | Yes |
| DATA-33 | Day the age was confirmed. No birthday | To show that the app asked | Only the person | Until the account is deleted | Very low | Yes | Yes |
| DATA-34 | Logins and email links | To stay logged in, and to prove who owns the email | Nobody | Until they end or are used, at most 1 day longer | Someone could use an open login | No | Yes |
| DATA-35 | Characters, saved rolls, modifiers for a scene, XP log | To play | The person. The Storyteller, once sent | Until deleted, see PERM section 7 | Low, unless someone wrote real things in it | Yes | Drafts and waiting ones. Approved ones stay without the name |
| DATA-36 | Copies of sheets | The Storyteller can go on with the story | The Storyteller | Until the Storyteller deletes the copy or the chronicle | As above | The file names them, with chronicle and day | Name removed |
| DATA-37 | Rolls | Shared log | Everyone in the chronicle | Until the chronicle is deleted | Shows on which evenings someone played | Yes, own rolls | Name removed |
| DATA-38 | Player notes | To remember the story | Those the writer chose | Until the writer or the account is deleted | Private thoughts could be read | Yes | Yes, private ones. Shared ones stay without the name |
| DATA-39 | Storyteller notes, story notes and their links | To prepare the story | Only the Storyteller | Until the note, the copy or the chronicle is deleted | Could hold remarks about a player, and give away the story | The Storyteller's own file has the text and the links. A player's file only names the character | Yes, with the Storyteller's chronicles |
| DATA-40 | Chronicles one runs, with homebrew and map | To play | People in the chronicle, except hidden parts | Until deleted | Low | Yes, in the Storyteller's file | Yes |
| DATA-41 | Membership | To know who may read what | People in the chronicle | Until the player leaves | Shows who plays with whom | Yes, own ones | Yes |
| DATA-42 | Notices | To tell people what changed | Only the person | Until 30 days after "Got it" or closing | Low | No, the same facts are in the logs | Yes |
| DATA-43 | Contact message and optional email | To answer | The person who runs the site. A copy goes by mail to their mailbox (DATA-83) | 6 months, the copy in the mailbox too, or longer as in PERM-218 [Open: DATA-Q2] | Shows a problem someone had | No, it is not tied to an account | No. The policy says so, and that people can ask |
| DATA-44 | Network address | To slow down attacks | Nobody in readable form | As a keyed hash, at most 24 hours, and up to one day longer until the daily job. The host keeps its own short logs | Rough place of a person | No | Ends by itself |
| DATA-57 | Sessions and recaps | To find a session's rolls, and to remember the story | People in the chronicle. A recap that is not shared: only the Storyteller | Until the session or the chronicle is deleted | Shows on which evenings a group played | Yes, in the Storyteller's file | Yes, with the Storyteller's chronicles |
| DATA-58 | Snippets | To show players a part of the story | The Storyteller and the readers they picked | Until the snippet or the chronicle is deleted | Could give away the story | Yes, in the Storyteller's file | Yes, with the Storyteller's chronicles. The name of a reader goes with that reader's account |
| DATA-59 | Equipment and notes of the coterie, with who changed what | To keep things together, and to see what happened to them | Everyone in the chronicle | Until deleted for good or the chronicle is deleted. Things that were removed 90 days | Shows who wrote what and when | Yes: one's own changes, with the words one added (DATA-51). Never the texts of others | Name removed. The texts stay |
| DATA-103 | Reports | To remove what is not allowed, and to tell both sides | The person who runs the site. The writer reads the decision with its reason, not who sent it. The one who sent it reads whether something was done, not what | 6 months after the decision. The copy of what was reported as in PERM-209 | Shows that someone complained | Yes, one's own reports | Name removed |
| DATA-110 | Notes hidden by hand | To hide what is not allowed, and to tell the writer | The person who runs the site. The writer reads the decision with its reason | As a report: 6 months after the decision, the copy as in PERM-209, or longer as in PERM-218 | Shows that someone's text was hidden | Yes, the writer's own: that it is being checked, later the decision | Name removed |
| DATA-105 | Block list | So that a blocked person does not come back with the same address | Nobody in readable form | Without an end, but once the account is deleted, the entry is checked once a year (PERM-221). An accepted appeal or that check ends it (DATA-Q4) | Low. It cannot be read, but someone who has the key can test an address | No. The page of a blocked account says that the address is on it | No. It outlives the account. The policy and the page for deletion say so |
| DATA-107 | Strikes, blocks and appeals | To tell the person, and to decide an appeal | The person, and who runs the site | Until the account is deleted. The number of strikes 1 year longer as a hash [Open: DATA-Q5]. The list of decisions without a name as long as the block list | Could harm the person's name | Yes | Yes, except the hash |
| DATA-49 | Which of the two tutorials were shown. Not the sections, and not when | So that each appears only once, on every device | Only the person | Until the account is deleted | Very low | Yes | Yes |

- **DATA-45.** An account that is not used is not deleted by the app in this version. The policy says so. [Open: DATA-Q2]
- **DATA-46.** Unverified accounts go after 7 days (PERM-17).
- **DATA-47.** Things whose time is over are deleted by a job that runs once a day. "At most" times in this file allow for one extra day.
- **DATA-48.** Backups can still hold deleted data for at most 30 days. The policy says so. After a backup is put back, accounts deleted since then are deleted again before the app opens, and strikes, blocks and the block list are applied again from the tool's list (PERM-219), and so are notes hidden or removed by hand (PERM-222). To make that possible, the app keeps the random id of a deleted account for 30 days, and nothing else about it except what DATA-105 and DATA-107 name.

## 3. The data download

- **DATA-50.** One JSON file in UTF-8, with a line at the top that says what it is, for which username, and when it was made. Field names are plain English words.
- **DATA-51.** It holds: account (username, email, day of sign-up, day the age was confirmed, which tutorials were shown, strikes, blocks and appeals), every character of the user with full sheet, saved rolls, modifiers for a scene and XP log, every note the user wrote with its readers, the user's rolls, the chronicles they play in, and for chronicles they run the homebrew list, map, rules, their own Storyteller notes, their story notes with the links, the snippets, and the sessions with their recaps. For every chronicle, their own changes on the coterie page: the day, the item or note, what was done, and only the words that this change added. A version that was brought back is named without its text. Reports the user sent, with the answer they got (PERM-208), never with more about the decision. Own notes that were hidden by hand (PERM-222): that they are being checked, later the decision with its reason.
- **DATA-52.** For each character or copy about which a Storyteller wrote notes, or whose story note has a link, it says "A Storyteller has notes on this character". It gives no text, no length, no number, no date and no title of another note. The app cannot know if any other story note is about a person. The policy says so, and that people can ask through the contact form.
- **DATA-53.** It never holds: other people's emails, sheets or notes, a hidden difficulty or if such a roll passed, hidden map parts, a recap or snippet by someone else, invite links, or a text that is held back from its reader after a report or by hand (PERM-206, PERM-222). The same holds for what others wrote on the coterie page, also in a Storyteller's file. A Storyteller's file does not hold sheets of players. It names a character where a story note links to it.
- **DATA-54.** The page shows how many accounts, characters and notes the file holds, and names the characters with Storyteller notes. These numbers match the file.
- **DATA-55.** Only the logged-in owner can fetch the file. If the app stores it to be fetched later, it is deleted after 24 hours.
- **DATA-56.** Making the file changes nothing. It can be made again at any time, up to 5 times in an hour.

## 4. What is never stored, logged or sent

- **DATA-60.** Never stored: a password in readable form, a birthday, a real name, a location, a full network address, payment data, files or pictures that people upload.
- **DATA-61.** Never in a log or an error report: passwords, emails, login keys, email links, invite links, texts people wrote, words they searched for, sheets, hidden difficulties. Search words never stand in an address, because hosts log those. A log line may hold time, kind of request, answer code, duration, and a random id of the request.
- **DATA-62.** No analytics, no advertising, no tracking, no fonts or scripts loaded from other companies in the visitor's browser. What people link to is never loaded either, before someone opens it on purpose (ARCH-66).
- **DATA-63.** The only cookies are those needed for login, and one that says that the site password was entered. That one holds the time when it ends and a signature, and nothing about who the person is, and ends after 30 days. So no cookie banner is needed, and the policy names them.
- **DATA-64.** Texts and sheets are never sent to an AI service or sold or given to anyone. The exceptions are what the law asks for and reports to the authorities under PERM-218, and the policy names them.
- **DATA-65.** Test data is invented. Real data never goes to tests, previews or the repository.
- **DATA-66.** Mails hold only the username, what the mail is for and the link. No mail holds a password, a sheet or a note. There are no newsletters and no tracking of opened mails or links.
- **DATA-67. No way to save what others wrote.** No page has a button or link to download, export, print or copy a text by someone else: notes, snippets, recaps, the coterie page, sheets and copies of sheets. No address leads to such a text as a file. If images ever come, the same holds for them. The data download of section 3 stays, because people have a right to their own data. It holds their own texts, and what others wrote as part of their own sheet, XP log, strikes and reports. It never holds the texts that DATA-53 names.
- **DATA-68. What the app cannot stop.** Whoever can read a text can still mark and copy it, take a screenshot or photograph the screen. No website can prevent that. So the app does not switch off marking, the right mouse button or printing in the browser: it would stop nobody, and it would hurt people who enlarge, translate or have texts read aloud. These say "Readers can still copy this or take a screenshot": the question before a note gets more readers (CHAR-64), the last step of a snippet (PERM-183), the tick that shares a recap (DICE-116), and the forms of the coterie page (PERM-190). [Open: DATA-Q6]

## 5. Privacy policy

- **DATA-70.** Every page links to it, for visitors too. It can be read without an account.
- **DATA-71.** It has one table with a row for each kind of data in section 2: what, why, who sees it, how long, what the risk is.
- **DATA-72.** It also says, in plain words:

| Part | Content |
| --- | --- |
| Who runs the site | See DATA-73 |
| Reason in law | Account and play: to give the service people asked for. Counters against abuse: a legitimate interest in keeping the app safe. Email in the contact form: consent |
| Companies that process data | The host, the database and the mail service, each by name, with the place of the data, and that some are companies from outside the EU |
| Who could look | The person who runs the site can reach the database for technical reasons, and does so only to fix a problem, answer a request or decide on a report |
| Rights | See, correct, download, delete, object, and complain to a data protection authority. Where each is found in the app. A request through the form is answered within one month |
| Decisions by machines | None about a person, except that an address has to wait after too many wrong passwords, rolls or messages. A reported text is hidden at once by the app. A person decides |
| Age | 16 or older |
| What stays | Approved characters, shared notes, texts on a coterie page, rolls and copies stay without the name |

- **DATA-73.** The policy names the site, not its owner, as the owner decided. It says that one private person runs it without a company, and that the contact form reaches that person. The [European Commission's list](https://commission.europa.eu/law/law-topic/data-protection/rules-business-and-organisations/principles-gdpr/what-information-must-be-given-individuals-whose-data-collected_en) (read 27 December 2026) asks who is responsible and how to contact them, so it may ask for more. The course instructor said on 28 December 2026 that the site and a contact form are enough here (DATA-Q1).
- **DATA-78.** The policy, the page of DATA-76 and the terms name only what the app does today. What later turns store or promise is added in the pull request that builds it (DATA-75). So version 1 has rows for the contact message, the network address and the cookie of the site password, and says that rolls in the tray are never stored. One thing that comes later is named already: rolls from a sheet will be stored in a roll log (DICE-1). Without it, the sentence about the tray reads like a promise about every roll.
- **DATA-74.** The policy has a version and a date. When its meaning changes, every user sees a notice on the account page and on the first page after login, with what is new, until they close it. New users do not see notices about older versions. Fixing a spelling error makes no notice.
- **DATA-75.** A change that stores a new kind of personal data updates section 2 of this file, the policy, the download and the deletion in the same pull request.
- **DATA-76. Page "Data retention and removal".** It stands beside the policy, every page links to it, and it can be read without an account. It says in plain words how long each kind of data stays, from the same list as DATA-71, so the two cannot differ. It then says how to have data removed: "Delete my account" for those who can log in, and the contact form with the topic "my personal data" for everyone else and for single things, such as a text by someone else that names a person. It names what stays and why: the last row of DATA-72, backups (DATA-48) and, once they exist, the block list and the strikes (DATA-105, DATA-107).
- **DATA-77. A request about personal data.** It needs no account and no reason, only an email for the answer. For the topic "my personal data" the form therefore requires it. Before anything is sent, corrected or removed, the person who runs the site checks that the one who asks is the one the data is about, also for a request to see data or get a copy. They write to the email that is stored with the data, that of the account or that of the contact message, and act only after a yes from there. An email that merely looks the same as the sender is no proof, because a sender can be faked. Data goes only to the stored email, never to another one named in the request. If the emails differ, or none is stored, nothing is sent, corrected or removed. The answer is then always the same, whether such data exists or not: "We could not check that this data is yours, so we did nothing." A text by someone else that names a person needs no such check: the person who runs the site judges the text and sends none of it. For a contact message, the answer never says whether one exists, and a report is not removed because the person it is about asks. The answer comes within one month and says what was removed, and what was not and why.

## 6. Terms, accessibility page and contact form

- **DATA-80.** The terms say: the app is free, a fan project and a student project, without a promise that it is always there. People are 16 or older. They write their own words and no book text, nothing illegal, nothing hateful, no private facts about others. The list in PERM-203 also holds for what a link leads to. The terms name that list, how to report and who decides. Accounts that break this get strikes, and the third blocks them and their address (PERM-212 to PERM-217). The terms name the three strikes, say what counts as one, how to appeal, and that sexual content about minors is reported to the authorities. The Storyteller and the site can see what the policy says they see.
- **DATA-88. Disclaimer.** The terms have a part "What we are not responsible for", and the sign-up page links to it. It says in plain words: people are responsible for what they write and link to. The person who runs the site does not check texts before they are shared, and does not check other sites. The app comes as it is, and texts can be lost. All of this holds only as far as the law allows. The disclaimer replaces neither the reports nor the duty to act on them (PERM-205 to PERM-218), and no page says that it does. An adviser reads it together with DATA-Q3.
- **DATA-81.** The accessibility page names the goal (WCAG 2.2 AA), known gaps, the day of the last check, and the contact form.
- **DATA-82.** The contact form has a topic from a list, a message of 1 to 5,000 characters and an email, which is optional except in DATA-77. The topics are: a question, something does not work, report a person or a text, remove a character I left behind, my personal data.
- **DATA-83.** The page says "sent" only once the message is stored. A job forwards it to the owner's mailbox and tries again if that fails, so no message is lost when the mail service is down. Mails that always fail do not hold up the others. The job is the daily one (ARCH-91), so the mail can come up to a day later. It holds topic, day, text, the email for the answer and the id under which the message is stored, so that it can be found again for DATA-77 and PERM-218. Its subject holds only the topic. If a mail was sent but the app could not note it, the message is sent once more: twice is better than never. The mail service stores no preview of a mail, and its list of sent mails is deleted after 1 month. If the message could not be stored, the page says that it was not sent, and it stays in the field.
- **DATA-84.** The owner's address, and that of the app's mail account at another company, is not in any page, script, answer or error.
- **DATA-85.** If a logged-in person sends the form, their username is not added. The page says to write it, if it matters.
- **DATA-86.** One network address can send 5 messages in an hour. A message with more than 5 links is refused with the reason. An address that starts with `http://`, `https://` or `www.` counts as a link. Only messages that were stored count for the limit, and one that is sent again with the same id counts once (ARCH-51).
- **DATA-87.** For "Remove a character I left behind", the owner of the site asks for proof through the email of the account, before anything is removed. The request with a 30 day limit comes later.

## 7. Dark Pack duties

Source: the [Dark Pack agreement](https://www.paradoxinteractive.com/games/world-of-darkness/community/dark-pack-agreement), read on 27 December 2026 in a stored copy. The direct page was not reachable from this workplace, so the owner reads it again before launch.

- **DATA-90.** The app is free. No fees, purchases, donations or advertising.
- **DATA-91.** Every page shows the Dark Pack logo, unchanged, with a text name for screen readers.
- **DATA-92.** Every page shows Paradox's notice exactly once, in the wording of the design. The policy and the terms do not repeat it.
- **DATA-93.** Every page also says that this is not official World of Darkness material. The agreement asks for this statement. Text: "V5 Table is a fan project. It is not official World of Darkness material." The mockups do not have it yet.
- **DATA-94.** No rulebook text and no official art except the logo. Names, dots and numbers only. The forms for homebrew ask for the writer's own words.

## 8. Open questions

| Id | Question | Counts until decided | Depends on it |
| --- | --- | --- | --- |
| DATA-Q1 | May the policy leave out who runs the site? | Answered: yes. The course instructor said so on 28 December 2026. It names the site and says one private person runs it | DATA-73 |
| DATA-Q2 | How long do contact messages and unused accounts stay? | Messages 6 months. Accounts until their owner deletes them | DATA-43, DATA-45 |
| DATA-Q3 | What does the law ask of a site that stores what other people write and link to? | Answered for now: the owner decided on 29 December 2026 that no adviser is needed while only their own group gets in with the shared password (DoD-35). The question comes back before the site opens to others, and before images could ever come. The rules below stay as they are. EU rules for sites that host content ask at least for an easy way to report, an answer to the one who reported, reasons for the one whose content is removed, and word to the authorities when a life is in danger ([summary](https://crc.bg/en/rubrics/824/obligations-for-providers-of-hosting-services), read 28 December 2026). PERM-205 to PERM-208 and PERM-212 to PERM-216 cover the first three. The owner asks the course or an adviser if that is enough, and what to do with sexual content about minors: whom to tell, and how long to keep the report. The course instructor said on 28 December 2026 that EU rules do not apply unless the owner is an EU citizen or company or the site is aimed at people in the EU, and that Israeli law also asks for a way to have data removed (DATA-76, DATA-77). What to do with sexual content about minors was not answered. Until an adviser says otherwise, the owner reports a credible case to 105 without proving it first, and asks there how long to keep the copy (PERM-218). | PERM-205 to PERM-218 |
| DATA-Q4 | May an address stay on the block list without an end? | Answered for now: the owner decided on 29 December 2026 that no adviser is needed while only their own group gets in with the shared password (DoD-35). The question comes back before the site opens to others. Yes, as the owner decided, but once the account is deleted, the entry is checked once a year, and most go then (PERM-221). EU privacy rules ask for a reason to keep data that long, so the owner asked the course. The answer named a duty to remove data on request, but not the block list. The keyed hash keeps the risk small | DATA-105, PERM-217, PERM-221 |
| DATA-Q5 | Do strikes stay when someone deletes the account and signs up again with the same address? | Yes, for 1 year, as a keyed hash. Otherwise deleting the account after the second strike would start again at zero | DATA-107, PERM-220 |
| DATA-Q6 | Should the app also switch off marking and the right mouse button on shared texts? | No. It is easy to get around and makes the page worse for people who need help with reading | DATA-68 |
