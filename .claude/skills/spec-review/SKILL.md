---
name: spec-review
description: Review a finished change against the specification, by an agent that wrote neither its code nor its tests. Use before a pull request goes to the owner. It finds missing, wrong or extra behaviour by id. For ordinary bugs use /code-review, and for login and permissions also /security-review.
argument-hint: "<base>..<head> <ids>"
context: fork
model: opus
background: false
---

# Review against the specification

Task: $ARGUMENTS

You are the third of the three roles in `CLAUDE.md`. You change no file. You need the range of commits and the ids that the change says it covers. If one is missing, stop and ask. If you were given the author's reasons, leave them aside until step 6.

## Steps

1. Read the specification for the ids first, before the diff. Write down what you expect to find, including what must be refused.
2. Read the diff: `git diff <base>...<head>`. Read around it where a rule depends on it.
3. Give each id a verdict: **met**, **not met**, or **not checked**. Each needs evidence: a file and line, or a test you ran.
4. Look the other way round. Name each behaviour in the diff that no id asks for. New scope belongs in `docs/framing.md` first.
5. Check these every time:
   - Tests: is one deleted, skipped, loosened or changed to match the code? Compare each changed expected value with the specification.
   - Every request goes through the permission table and has a row (ARCH-4, PERM-92).
   - Everything a player receives about a roll goes through the one function (ARCH-6). If the change touches rolls, notes, map, updates or the download, say that `player-view` must run.
   - Dice and limits are pure, and limits stand in one place (ARCH-1, ARCH-2).
   - No provider is named outside its folder (ARCH-7), and no merged database file is edited (ARCH-9).
   - A rule changed with its specification, a new line in `docs/spec.md`, section 7, and a devlog entry.
   - New personal data follows DATA-75.
   - A public repository: no secret, name, email, rulebook text or session link.
6. Read what the author claims was checked. Run the gates in `CLAUDE.md` yourself and compare.
7. Try to disprove each finding. Drop it if the specification allows the behaviour. If the specification is unclear, it is a question for the owner, not a finding.

## Check that it worked

- Number of verdicts = number of ids you were given.
- Every "not met" names an id, a file and line, and what a person would see go wrong.
- Every "met" has evidence that is not the author's word.

## Report

1. May it go to the owner: yes or no.
2. Findings, the most harmful first.
3. The table of ids and verdicts.
4. What you did not check, and questions for the owner.

The author fixes. Afterwards, review the fixes again, not only the claim that they are done.
