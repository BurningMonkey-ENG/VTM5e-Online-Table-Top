---
name: player-view
description: Check what a player's browser really receives, to find leaks of hidden difficulties, private notes, other sheets, hidden map parts and emails. Use when a change touches rolls, the log, live updates, notes, sheets, the map, error answers or the data download, and at the end of turns 2 and 3.
argument-hint: "[area]"
---

# What a player's browser receives

A page that looks right proves nothing. Read the answers of the server. The rules are DICE-43 to DICE-48, section 5 of `docs/spec/permissions.md`, DATA-52 and DATA-53.

Run the app on this machine with its local database and invented data (ARCH-101). Never use the online app. If the app cannot start yet, stop and say so.

## Set up

1. Make a chronicle with a Storyteller and two players with approved characters, and an outsider.
2. Give everything hidden its own marker, a made-up word used nowhere else: Storyteller notes, the title and text of a story note, the words on a link between story notes, a recap that is not shared, a snippet for the other player, the description of an image in it, the part of a story note that its snippet leaves out, a private note, a note for the Storyteller, a hidden box, the other player's sheet, and the name part of each email. Note the invite link too. Keep a list with the ids of these things, and a link to a hidden box.
3. Save a separate browser login for each person, outside the repository.

## Capture

For each person, record every answer in full: page source, data requests, live updates, the answer after a roll, refusals, the data download, and what the browser stores. Open every page that the person can reach. Then ask directly for each hidden thing by its id.

## Compare

1. **Markers.** Search each player's and the outsider's capture for every marker and id. PERM-100 to PERM-112 say who may receive what. A count that includes a hidden thing is a leak too.
2. **Hidden number.** In a chronicle with all homebrew rules off, take a stored roll with a net score of 1 or more and a 1 on a hunger die, as in A16 and A17. Set a hidden difficulty above the net score and capture the player's answer. Change only the number, so that the roll passes, and capture again. The two must be the same, byte for byte, apart from what every answer changes by itself. Name each such field.
3. **No sign.** During that change, the player gets no update, no "Changed" badge and no new time (DICE-46, ARCH-40). Do the same with a hidden box and link (PERM-110).
4. **Next roll.** Repeat step 2 with a difficulty for the next roll (DICE-47).
5. **Refusals.** A hidden thing and one that does not exist give the same answer (PERM-91).

A player may learn that a difficulty exists, and that a net score below 0 is bestial. Neither is a leak (DICE-44).

## Check that it worked

- The Storyteller's capture does contain what the Storyteller may see: its own notes, the hidden box, the hidden number. If not, the capture is broken and an empty search proves nothing.
- The writer's capture contains the private note, and no other capture does.
- Every way in "Capture" has a result for both players, or stands under "not checked".

## Report

For each leak: the rule, who received it, in which answer, and the steps. Each leak gets a test through `spec-tests` before it is fixed. Delete captures and saved logins, and commit none of them.
