# Project rules

A short start. The full version is written from the specification in phase 4.

## Phases

Work goes in this order: description, design, specification, this file, skills and MCP servers, building. A phase starts only after the owner approved the one before it. No app code before the specification is approved.

- `docs/framing.md` says what the app is for, what is in scope and when it is done. Read it first.
- One lead agent directs. Each sub-agent gets its own part, with an input, an output, the files it may change, a check and a point to stop. No two change the same file.
- A result is reviewed by an agent that did not write it.

## When to stop and ask

- A rule of the game is unclear. Do not pick one silently.
- A request changes the scope or skips a phase.

## Every pull request

- Commit before every agent run. One change for each commit, with a message that says what changed.
- Add an entry at the top of `docs/devlog.md` as part of the work.
- The owner reviews and merges.

## The repository is public

Never commit secrets, real player data, rulebook text, links to agent sessions, or anyone's name, email or location. Never rewrite history.
