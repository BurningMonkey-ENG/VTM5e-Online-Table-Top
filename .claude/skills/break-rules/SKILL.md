---
name: break-rules
description: Prove that the tests notice broken rules, by breaking dice, limit, permission and hidden difficulty rules on purpose, one at a time, and putting each back. Use at the end of each turn before its tag, and after a large change to the tests.
argument-hint: "[turn]"
---

# Break rules on purpose

`docs/spec.md`, section 4, asks for this in every turn. A break that stays in the code is worse than no check, so follow the order.

## Before you start

- `git status --short` prints nothing. If it prints something, stop.
- All gates pass, with the commands in `CLAUDE.md`. If it names none, stop.
- The database is the local one (ARCH-101).

## Choose the breaks

At least one from each row that is built. Read the last results in `docs/devlog.md` and choose other rules than last time. Choose small mistakes that someone could really make.

| Kind | Examples |
| --- | --- |
| Dice | A rerolled skull loses its −1 (W2). Any hunger 10 makes a crit messy (T5). A net score below 0 is not bestial (S4) |
| Limits | A limit moved by one. A price for the wrong level. One C-T case that is allowed instead of refused |
| Permissions, too wide | A "No" in the table of `docs/spec/permissions.md` is let through |
| Permissions, too narrow | An "Own" or "Yes" is refused |
| Hidden difficulty | A field that depends on the hidden number is sent to a player (DICE-45) |

Write down for each: the id, the change, and which test should fail.

## For each break, one at a time

1. Change the code, never a test. Change as few lines as possible. For a rule inside the database, change it in the local database, not in a merged file (ARCH-9).
2. Run the tests.
3. Read the failure. It counts only if a test for that id fails on the wrong value. An app that does not start proves nothing.
4. Put it back: `git restore <file>`. Set up the local database again if you changed it.
5. Confirm that `git status --short` prints nothing. Only then make the next break.

Never commit, push or deploy while a rule is broken.

## If no test failed

The check found a gap. Put the rule back. Have the missing test written with the `spec-tests` skill, not by whoever wrote the code. Break the same rule again and see it fail. If several levels check the same rule, name which one still held.

## Check that it worked

- `git status --short` prints nothing, and all gates pass again.
- There is a result for dice, limits and permissions at least.

Then add to this turn's entry in `docs/devlog.md`: id, what was broken, which test failed, and each gap that was found. Report the gaps honestly, also those that are closed now.
