# Architecture

Sections 1 to 6 are true whatever tools are chosen. Section 7 compares tools and recommends some. [permissions.md](permissions.md) says who may do what, [data.md](data.md) what is stored.

Text after "[Open: ...]" is the recommended answer. It counts until the owner decides otherwise.

## 1. Boundaries

- **ARCH-1. Dice engine.** One part scores rolls. It knows nothing about pages, database, network, clock or chance. It gets the faces from outside, so the same faces always give the same result. All cases of `docs/dice-rules.md` run against it (DoD-1).
- **ARCH-2. Character limits.** One part decides whether a sheet, a dot or a purchase is allowed and what it costs. It is as pure as the engine. The page uses it to stop dots, the server uses it to refuse requests. The limits are written once. If a limit must also exist in the database, the same test cases run through both.
- **ARCH-3. Chance.** Every die is thrown on the server with a random source made for security. Each face from 1 to 10 is equally likely. No request can contain a face, and no answer says what a next die will be. This includes tray and practice rolls. The server keeps nothing of those two (DICE-1), so for them the browser asks only for a number of dice, from 1 up to the limits of DICE-15. The page holds the roll, puts the faces in and counts the rerolls.
- **ARCH-4. Permissions.** The server or the database checks every read and every change. Hiding a button is never the check. The site password (PERM-3) is checked first, on the server, for pages, requests and live connections. All requests pass one place that knows the permission table, and what is not listed there is refused.
- **ARCH-5.** The browser never talks to the database with rights beyond its user. A tool that skips the checks is used only for the daily job, account deletion, and decisions on reports, notes and accounts (PERM-207, PERM-212, PERM-222), and is named so in the code.
- **ARCH-6. What players get.** One part turns a roll into what a player may see. Every way to the browser uses it: page, live update, answer after a roll, download.
- **ARCH-7. Providers.** Code that knows the database, login, mail or host stays in one folder for each. Dice, limits and pages never name a provider. Changing the mail service changes one folder.
- **ARCH-8.** The app runs on one computer with only `README.md`, without an account at any provider. Mails then appear in a local list. The database starts empty, or with invented examples.
- **ARCH-9.** Changes to the database are numbered files that run once, in order. A merged one is never edited.
- **ARCH-10.** Secrets are only in the settings of host and repository. A missing one stops the start with a message that names it, not its value.
- **ARCH-11.** Requests that change something are accepted only from the app's own pages. Text of users is shown as text, never run as code or as markup.
- **ARCH-12.** The server decides the time. Pages show it in the reader's own time zone.

## 2. Live updates

- **ARCH-20.** A new or changed roll shows on every open roll log and dashboard of the chronicle within 5 seconds, without reloading (DoD-3).
- **ARCH-21.** The same holds for trackers on the dashboard and on an open sheet, the chronicle's dice rules, a difficulty set for one's next roll, what counts for a scene, and purchase notices. Other pages may show changes on the next load.
- **ARCH-22.** The live way is only a messenger. After a break the page asks for everything since the last update, so nothing is missed or shown twice. Order comes from the server.
- **ARCH-23.** If no update came through for 15 seconds, the page says "Not live" with the time of the last one. It keeps trying, and "Update now" tries at once. Rolling still works.
- **ARCH-24.** Losing the right to see a chronicle stops its updates at once, at the latest with the next one.
- **ARCH-25.** A hidden tab may stop asking. It catches up within 5 seconds after it is shown. A tab without any input or new event for 60 minutes may stop too, and then says "Not live".

## 3. Errors, conflicts and sending twice

### Waiting and failing

- **ARCH-30.** After 10 seconds without an answer, the page says so. Where sending twice does no harm, it offers Try again. A table roll, purchase, award or undo has no Try again and is never sent again by itself: the page goes on waiting as in DICE-62, and then offers "Check for the result" as in DICE-63. A lost tray or practice roll does not count, and the visitor can press again (DICE-24).
- **ARCH-31.** Every change happens completely or not at all.
- **ARCH-32.** A refusal has a fixed code and a sentence. The sentence says what the server kept and why. An unexpected error shows a plain sentence and a short number to quote in the contact form, never technical details.
- **ARCH-33.** What someone typed stays in the page after a failure. If a login ended meanwhile, a new login on that page does not lose it. The same holds for the site password: when it ended or was changed, the open page asks for it in place, and a live log says why it stopped.
- **ARCH-34.** If one part of a page fails, the others still work.
- **ARCH-35.** Offline, a bar says so and everything that needs the server is disabled. Pages already open can be read.
- **ARCH-36.** The app may keep the characters list and opened sheets on the device, to read them offline. Never Storyteller notes, story notes, snippets, copies or other people's sheets. Log out and account deletion remove them. [Open: ARCH-Q4]

### Two people, one thing

- **ARCH-40.** Everything that can be changed has a version. A change says on which version it was made. If the version is older than the stored one, the change is refused and nothing is overwritten. The answer holds the newest value and who set it. A version, or a time of change, that a player receives moves only when something changed that this player can see.
- **ARCH-41.** Versions are fine enough that two people do not block each other by chance: each tracker, each trait, each free text, each weapon or item, each note, each link between story notes, each saved roll, each session, each recap apart from its session, each snippet, each item and note of the coterie, each modifier for a scene and each rule by itself.

| Id | Conflict | How it ends |
| --- | --- | --- |
| ARCH-42 | Tracker or dot | The first change counts. The other person sees the new value and who set it |
| ARCH-43 | Free text, draft field, note, recap, snippet | Both versions stand side by side. The person chooses. A note can also keep both |
| ARCH-44 | Rule of the chronicle, homebrew entry, link between story notes, saved roll, name of a session | The first change counts. The other sees the newest, and what they typed stays |
| ARCH-45 | Approve and take back | The first one counts. The other is refused |
| ARCH-46 | Two purchases at once | Both are checked one after the other. XP never goes below 0 |
| ARCH-47 | A roll while trackers, rules or difficulty change | The server uses the newest Hunger, Willpower, rules and difficulty at the moment of the roll |

### The same request twice

- **ARCH-50.** Each of these carries an id made by the page, new for each intention: table roll with its bonus dice and Willpower rerolls, healing, Rouse checks and other checks with dice, purchase, award, undo, approve, send, create, join, leave, contact message.
- **ARCH-51.** The same id from the same account counts once. The second request gets the answer of the first, also if both arrive at the same time. No new dice are thrown.
- **ARCH-52.** The same id with other content is refused.
- **ARCH-53.** An id is remembered for 24 hours. A page can ask with it whether a request arrived. The answer is the result or "never arrived". After "never arrived", a late request with that id is refused, so nothing appears afterwards. For a contact message, sending it again with the same id is that question, because it counts once.
- **ARCH-54.** Ids of a chronicle or character are random. Knowing one gives no rights.

### Limits against abuse

- **ARCH-55.** These hold for each account, or for each network address for visitors. Beyond them the answer says how long to wait. Mails to an address without an account count in the same way, so the answer does not show whether an account exists.

| Action | Limit |
| --- | --- |
| Rolls | 30 in a minute |
| Other changes | 120 in a minute |
| Sign-ups from one address | 10 in an hour |
| Wrong tries of the site password | 10 in 15 minutes for one network address (PERM-6) |
| Mails to one email address | 5 in an hour, 60 seconds apart |
| Changes on a coterie page | 60 in an hour |
| Reports | 10 in a day |
| Contact messages | 5 in an hour for one network address (DATA-86) |

- **ARCH-56.** The whole app sends at most 270 mails a day on a plan that allows 300. Deletion and reset come before verification when few are left. Someone who gets no mail is told to try tomorrow, not that it was sent. Once the app has no mails left for a kind of request, everyone who makes one gets that answer, also for an address without an account.

## 4. Text people type

- **ARCH-60.** Every language and script is accepted, also from right to left, with emoji. A name in Arabic is stored, searched, shown and downloaded as typed.
- **ARCH-61.** Cleaning text follows CHAR-77, with its cases. One function does it for every field, in the page and on the server.
- **ARCH-62.** Text is stored in the Unicode form NFC. Control characters are removed, except line breaks and tabs in long texts. So are characters that force a writing direction.
- **ARCH-63.** A required field without anything visible counts as empty.
- **ARCH-64.** Fields and shown texts choose their direction by their content. A name inside a sentence of the app does not turn the sentence around.
- **ARCH-66. Links to other sites.** An address that starts with `https://` can be opened from notes of every kind, snippets, recaps and coterie notes. Everywhere else, and for every other kind of address, it stays plain text. It always shows as it was typed, never behind other words. The app loads nothing from it: no preview, no picture, no title, no check on the server. So the other site learns nothing until someone opens it. [Open: ARCH-Q5]
- **ARCH-67.** In a text, the address is a button and not a link of the browser, so a middle click, a long press or "Open in new tab" cannot go around the dialog. Pressing it shows: "You are leaving V5 Table", the name of the site in large text and the whole address, "Stay" and "Open". The app has not checked what is there, and the dialog says so. Only "Open" is a real link. It opens in a new tab, which learns nothing of the page it came from. An address with a name or password before the site, such as `https://bank.example@other.example`, does not become a link. A site's name in other letters also shows in its plain form (`xn--`), so that one that only looks alike is noticed.
- **ARCH-68.** One text holds at most 10 links. More is refused with the number. A text with a link can be reported like any other (PERM-205).
- **ARCH-65.** Longest texts are in CHAR-78. These are added, and work the same way:

| Text | At most |
| --- | --- |
| Name of a chronicle or a map box | 80 |
| Storyteller notes on one sheet | 20,000 |
| Text of a story note | 20,000 |
| Words on a link between story notes | 120 |
| Name of a saved roll or a session | 80 |
| Recap of a session | 10,000 |
| Text of a snippet | 5,000 |
| Text of a report | 1,000 |
| Text of an appeal | 1,000 |
| Name of a modifier for a scene, who carries an item | 120 |
| Text of a coterie note | 10,000 |
| Note of a coterie item | 600 |
| Contact message | 5,000 |

## 5. Accessibility

Serves DoD-18 and DoD-19. Colours, sizes and parts are in `docs/design/look.md` and are not repeated here.

- **ARCH-70.** Every page meets WCAG 2.2 level AA. An automatic check runs on each pull request, for the pages of DoD-19 in their normal, error and empty states. An error stops the merge.
- **ARCH-71.** Everything works by keyboard alone, in an order that follows the page. The focus is always visible and never trapped, except in an open dialog. Escape closes a dialog or menu, and the focus returns to where it was.
- **ARCH-72.** Every control has a name, a role and a state for screen readers. Dots say their number, such as "Stealth, 3 of 5". Dice say kind and face.
- **ARCH-73.** Errors are spoken at once and tied to their field. Results, "Saved" and new rolls are spoken when the reader is done. A new roll never moves the focus.
- **ARCH-74.** After a page change, the title changes and the focus is at the main heading. Each page has one main heading and a link to skip to the content.
- **ARCH-75.** Text can grow to 200 percent, and a page of 320 pixels wide shows everything without scrolling sideways. The map and the graph of story notes have their lists as an equal way.
- **ARCH-76.** With reduced motion, nothing moves. Meaning never depends on colour, sound or motion alone.
- **ARCH-77.** Login fields allow password managers and pasting. No puzzle or picture test is used.
- **ARCH-78.** A button that is off can still be reached by keyboard and says why. A button of a stepper at its limit says why once it is pressed (DICE-18). The page language is set to English, and typed texts are not marked as English.
- **ARCH-79.** The latest two versions of Chrome, Edge, Firefox and Safari work, on computer and phone.

## 6. Performance and availability

Measured on the online app. "Phone" means a middle-class phone profile with a slow 4G connection in the browser's test tools. Each number is the 95th of 100 tries sorted by time, unless it says otherwise.

| Id | What | Target |
| --- | --- | --- |
| ARCH-80 | Main content of the front page and tray on a phone | Within 2.5 seconds |
| ARCH-81 | Main content of sheet, chronicle and dashboard on a phone, app awake | Within 3 seconds |
| ARCH-82 | Tap to the first visible reaction | Within 0.2 seconds |
| ARCH-83 | Roll sent to result shown, app awake | Within 1 second |
| ARCH-84 | Tracker change to "Saved" | Within 1 second |
| ARCH-85 | Roll to the Storyteller's screen, 20 tries | Every one within 5 seconds |
| ARCH-86 | First page with data after 10 minutes, and after 8 days, without any visitor | Within 5 seconds, with nobody waking anything |
| ARCH-87 | Program code for the first view of any page, compressed | At most 250 KB |
| ARCH-88 | Roll log with 1,000 rolls | Opens as fast as ARCH-81. It loads 50 at a time |
| ARCH-89 | One chronicle with 8 people for 4 hours | No error, no limit of a plan reached |
| ARCH-93 | Story notes with 500 notes and 2,000 links | The list opens as fast as ARCH-81, on a phone too. The graph shows within 3 seconds on a computer |

- **ARCH-90.** A public address tells whether the app and its database work, with yes or no and nothing else: `/api/health` answers `{"ok":true}` with code 200, or `{"ok":false}` with 503. Many who ask at once share one question to the database, so that this address cannot take the connections that count wrong passwords.
- **ARCH-91.** Once a day a job cleans up (DATA-47), sends waiting contact messages and writes one line that it ran, with numbers only. It runs at `/api/daily-job`, and only a caller with its secret starts it. It deletes first and sends afterwards, so a mail service that is down holds up no deletion. Two runs at once send no message twice. If the job fails for days, the app still works.
- **ARCH-92.** If the database cannot be reached, the front page, the rules, the privacy policy, the page on data retention and removal, and the tray still open. The site password works too: wrong tries then cannot be counted, so each answer waits 1 second. What protects it then is a long password (PERM-7). Rolls in the tray are not counted either. One broken connection does not mean that the database cannot be reached: the server asks again on another one, and every try still counts. If no connection helps, but the database answered in the last 10 seconds, the server asks people to wait 5 seconds, so that a short failure lets no try go uncounted. If the time ran out while the server itself stood still, the database may well work: the server asks it once more, and if it stood still again, it asks people to wait 5 seconds. A request of more than 256 KB is refused without looking into it, so that nobody can keep the server busy that way. A mistake in the app never counts as this either (ARCH-32). Login says that it does not work now. The contact form opens and says that the message was not sent.

## 7. Choice of tools

**Decided by the owner on 27 December 2026:** Vercel Hobby, Neon Free, Better Auth and Brevo, without buying a domain. Neon was chosen over Supabase because it can restore an earlier state and does not pause. The tables below are the comparison behind that choice.

Prices and limits were read on **27 December 2026** through a reading tool that sometimes serves a stored copy of a few hours to a few weeks old. Free plans can change at any time.

### What the choice must do

1. Never need waking by hand, in January or later, also after weeks without a visitor.
2. Free, or close to it.
3. Hold accounts, permissions and changes that happen completely or not at all.
4. Send mails to anyone.
5. Show a roll within 5 seconds.

### Facts

**Hosting**

| Option | Sleep and limits | Verdict |
| --- | --- | --- |
| Vercel, Hobby | Free. 1,000,000 function calls, 4 hours of active processor time and 100 GB traffic a month ([plan](https://vercel.com/docs/plans/hobby)). Only for personal or non-commercial use, and it can be ended at any time ([terms](https://vercel.com/terms)). Above the limits the site can be paused, and does not come back by itself ([fair use](https://vercel.com/docs/limits/fair-use-guidelines)). One region of our choice ([regions](https://vercel.com/docs/functions/configuring-functions/region)). Daily jobs are included ([jobs](https://vercel.com/docs/cron-jobs/usage-and-pricing)) | Fits. The app is non-commercial |
| Cloudflare Workers, Free | 100,000 requests a day. Pages without code are free and without limit ([pricing](https://developers.cloudflare.com/workers/platform/pricing/index.md)). Each request gets 10 milliseconds of processor time, then an error ([limits](https://developers.cloudflare.com/workers/platform/limits/index.md)) | Risky. Hashing a password safely is meant to take longer than that. The paid plan solves it |
| Render, Free | Sleeps after 15 minutes. Waking takes about one minute. A free database ends after 30 days ([free plan](https://render.com/docs/free)) | No |

**Database**

| Option | Sleep and limits | Verdict |
| --- | --- | --- |
| Neon, Free | Projects are not paused for inactivity. Only the computing part sleeps, after 5 minutes, and the next request wakes it, typically within a few hundred milliseconds ([answer by Neon](https://neon.com/faqs/does-neon-pause-inactive-projects)). 100 compute hours, 1 GB and 5 GB traffic a month for each project ([pricing](https://neon.com/pricing.md)). At the smallest size that is 400 hours awake ([plans](https://neon.com/docs/introduction/plans.md)). When the hours or the traffic are used up, it stops until the next month ([usage](https://neon.com/docs/introduction/usage-metrics)). Frankfurt is available ([regions](https://neon.com/docs/introduction/regions)) | **Chosen,** if open pages do not keep it awake for nothing |
| Supabase, Free | Database, login and live updates in one. 500 MB, 200 live connections, 2 million live messages a month, 2 active projects ([pricing](https://supabase.com/pricing.md)). A project with low activity over 7 days is paused, and a person must press Resume. A few requests a day usually count as enough ([pausing](https://supabase.com/docs/guides/platform/free-project-pausing)) | Misses need 1. A daily visit by a job helps, but no page promises it |
| Supabase, Pro | Never paused. From $25 a month ([pricing](https://supabase.com/pricing.md)) | Fits everything except the price |
| Cloudflare D1, Free | 5 GB, 5 million rows read and 100,000 written a day. Beyond that, errors until midnight UTC ([pricing](https://developers.cloudflare.com/d1/platform/pricing/index.md)). The page names no pause for inactivity | Fits only with Cloudflare as host |
| Firebase, Spark | 1 GiB, 50,000 reads and 20,000 writes a day. Its server functions need the paid plan ([pricing](https://firebase.google.com/pricing?hl=EN)) | Weak. Not made for data with many relations, and dice still need another host |

A job at GitHub that visits a sleeping service is no safe way either. In a public repository it is switched off after 60 days without activity ([GitHub](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)).

**Login**

| Option | Facts | Verdict |
| --- | --- | --- |
| Better Auth, a library in our own server | Login by username through an add-on, names compare in small letters ([username](https://better-auth.com/docs/plugins/username)). Can require a verified email, end the login with the browser, and end all logins on reset if switched on. Hashes with scrypt ([email and password](https://better-auth.com/docs/authentication/email-password.md)) | Fits. No other company holds the passwords |
| Supabase login | Part of Supabase. Its own mail service reaches only the project's team, 2 mails an hour. With a mail service of our own, 30 an hour at first ([mail](https://supabase.com/docs/guides/auth/auth-smtp)) | Only with Supabase. Login by username needs own work |
| Written by ourselves | | No. Too easy to get wrong |

**Email**

| Option | Facts | Verdict |
| --- | --- | --- |
| Resend, Free | 3,000 mails a month, 100 a day, 3 domains, data kept for 30 days ([pricing](https://resend.com/pricing.md)). Without an own domain it sends only to one's own address ([rule](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain)) | Not chosen: it needs a domain |
| Brevo, Free | 300 mails a day ([features](https://www.brevo.com/features/email-api/)). Without an own domain it replaces the sender's address and warns that people may mark such mails as spam ([senders](https://help.brevo.com/hc/en-us/articles/14925263522578)). The page lists "No Brevo logo" only for paid plans | **Chosen.** Works without a domain, but mails may land in spam. See ARCH-103 and ARCH-105 |

An own domain of the kind `.com` costs about $11 to $12 a year at the cheaper shops ([comparison by one of the sellers](https://porkbun.com/about/domain-cost-calculator/com.txt)).

**Live updates**

| Option | Facts | Verdict |
| --- | --- | --- |
| The page asks every 3 seconds | No further service. Permissions pass the same check as everything else | Enough for 5 seconds and a small table |
| Ably, Free | 6 million messages a month and 500 connections ([limits](https://ably.com/docs/platform/pricing/free)) | A way to grow. One more company and one more place for permissions |
| Supabase live updates | See the database table | Only with Supabase |

### The choice

**Vercel Hobby, Neon Free in Frankfurt, Better Auth, Brevo without an own domain, and pages that ask every 3 seconds.** Cost: nothing. The address of the app ends in `vercel.app`.

Reasons:

1. It is the only free combination here where the database's maker says it does not pause and wakes by itself. A grader waits a moment instead of finding a stopped app.
2. The database is ordinary Postgres and the login is a library. Both can move to another host.
3. Passwords and data stay in one database, so deletion and download are simple.
4. A 4 hour evening with 7 people makes about 34,000 requests, by our own count (7 people, one every 3 seconds). That is 3 percent of the month at the host, and 4 to 5 of the 400 hours at the database.

What it costs us:

- Verification mails can land in spam, and then a new user is stuck until they look there. A domain can still be added later without changing the code.
- Login, permissions and live updates are ours to build and test. Supabase brings more of this ready-made.
- An open page that asks forever would use up the 400 hours in 17 days. ARCH-25 prevents that. The compute size is fixed at the smallest.
- Free restore reaches back at most 6 hours and 1 GB of changes, with one snapshot made by hand and no scheduled ones ([plans](https://neon.com/docs/introduction/plans.md)). See ARCH-104 and ARCH-107.
- The host may end free plans or unused accounts. The code must therefore also start on any ordinary Node server (ARCH-8).

**Second choice:** Vercel with Supabase Free and a daily job that uses the database. Less to build, but the app can be found paused, and then a person must press Resume. With Supabase Pro this risk is gone, for $25 a month.

**Must hold with this choice**

- **ARCH-100.** Host and database run in the same part of Europe: Frankfurt. The app gets a new, empty project at each. No data from another project is copied into it.
- **ARCH-108.** The host builds and opens only the branch `main`. Building it for the main address first brings the database up to date (ARCH-9), over the direct address of the database. If that fails, the old version stays online.
- **ARCH-101.** Tests and pull requests use a database on the machine that runs them, not the online one.
- **ARCH-102.** From turn 1 on, a second copy of the app with its own empty database is online, and nobody opens it. It has the site password too. Its daily job is switched off at the host, because that would wake the database. Its address is given to nobody, so nobody writes a contact message there. After the check, its job is started once by hand, and the copy is deleted when it is no longer needed. After at least 8 days it is opened from a device that never used it (ARCH-86). The app that people work on is never quiet long enough for this check.
- **ARCH-103.** Mails arrive at three common mail providers, in the inbox or in spam. The result for each is written in the devlog. After sign-up, a reset and a new link, the page says to look in the spam folder too, and names the sender.
- **ARCH-105.** The sender is a mailbox made only for this app. The owner's own address is never the sender, because everyone who signs up would see it.
- **ARCH-104. Copies outside the service.** Once a week, and before each change of the structure, a job in a separate private repository saves an encrypted copy of the database. Nobody has to start it. GitHub deletes each copy after 30 days, and sends the owner a mail when the job fails. The key is not in any repository. The copy is restored once into an empty database before real people sign up.
- **ARCH-107. Copies inside the service.** Before a game evening or a risky change, the owner can save the one free snapshot at Neon. It is deleted within 30 days (DATA-48). A mistake can also be taken back within 6 hours. Both put back the whole database, so everything after that moment is lost for everyone.

## 8. Licence

- **ARCH-110.** The code has the MIT licence: anyone may use and change it, if they keep the notice. It covers our code, texts and dice drawings. It does not cover the Dark Pack logo, Paradox's names and notice, or the fonts, which keep their own licences. `README.md` says so. [Open: ARCH-Q2]

## 9. Open questions

| Id | Question | Counts until decided | Depends on it |
| --- | --- | --- | --- |
| ARCH-Q2 | Which licence? | MIT. The other common choice is AGPL, where anyone who runs a changed version must publish it | ARCH-110 |
| ARCH-Q4 | May opened sheets be kept on the device to read offline? | Yes, until log out. The design promises it on the characters page | ARCH-36 |
| ARCH-Q5 | May people link to images and other sites? | Yes, as links that are opened on purpose, never shown inside the app. The other choice is plain text that has to be copied. It is no safer, because people copy it | ARCH-66 to ARCH-68 |
