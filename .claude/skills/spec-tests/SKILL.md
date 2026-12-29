---
name: spec-tests
description: Turn rules of the specification into failing tests before any code for them exists. Use at the start of each part of a turn, when a case or rule is added or changed, or when a broken rule was not noticed by any test. Needs the ids, the interface to test against and the test files as arguments.
argument-hint: "<ids> <interface> <test files>"
context: fork
model: opus
background: false
---

# Tests from the specification

Task: $ARGUMENTS

You are the first of the three roles in `CLAUDE.md`. You write tests and no app code.

## Before you start

You need three things. If one is missing, stop and ask for it. If the interface lacks only a part, test the rest and list each value you could not check. Never guess names or shapes, and never take them from the code.

1. The ids, such as W1 to W9 or PERM-H13.
2. The interface: names, inputs and outputs of what the tests call.
3. The test files you may write.

Do not open app code, its history or a diff. Read only the specification, the interface you were given, and test files and settings.

## Steps

1. Find each id with a search in `docs/`. Read its row, its section and every id it names. Ids also stand in ranges, such as H1 to H46. A5 is not PERM-A5.
2. List the ids. For each, write down what must be true and what must be refused.
3. Stop at a rule that gives no single answer. Report it with the ids, the possible answers and a recommendation. Go on with the others.
4. Write one test for each case of a table, and at least one for each rule. Put the full id at the start of its name.
5. Take the expected value from the specification. Never work it out with the function under test.
6. Add the kinds that apply:
   - **Dice:** give the faces in. Check every value the row states, not only the net score. Use the homebrew rules that the row gives. Add the opposite setting only if another row or a rule gives its value, and name that source.
   - **Limits:** use one list of C-T cases for page and server (ARCH-2). Do not copy it.
   - **Permissions:** send a direct request for each column of the row, also Visitor and Outsider. Check the kind of refusal (PERM-91) and that nothing changed (PERM-90). Test "When" both ways.
   - **Sending twice:** same id twice, and at the same moment (ARCH-51, ARCH-52).
7. Use invented data on a local database only (ARCH-101, DATA-65).
8. Run the tests with the command in `CLAUDE.md`. If it names none, say that they did not run.

## Check that it worked

- Every id you were given has a test with that id, or stands in your list of open questions. Search the test files for each id and count.
- Each new test fails, and it fails because the rule is not built. Before the code exists, a missing module is the expected failure. A typing mistake is not: check the types against a stub of the interface that only throws "not built".
- A new test that already passes is reported. Either the rule is built, or the test checks nothing.

## Report

A table with id, test file, and result. Then open questions, and what you did not test and why.
