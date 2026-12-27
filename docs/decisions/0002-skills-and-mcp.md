# 0002: Skills and MCP servers

- **Date:** 27 December 2026
- **Status:** Proposed. The owner decides by merging.

**Decision in short:** no MCP server in this repository. Four skills of our own. A few existing skills, installed for the person and not in the repository.

An MCP server gives an agent extra tools. A skill is a written procedure that costs one line until it is used. Every tool costs room in each request and one more choice, so a server must do something that cannot be done otherwise. It can also carry in text that tries to steer the agent ([Claude Code](https://code.claude.com/docs/en/mcp)).

## MCP servers

| Server | What it adds here | What it reaches, and the risk | Verdict |
| --- | --- | --- | --- |
| GitHub ([settings](https://raw.githubusercontent.com/github/github-mcp-server/main/docs/server-configuration.md)) | Little. `git` and the `gh` command do branches, pull requests and check results | Repositories, issues and pull requests, also writing. It has a read-only mode. Its filter for strangers' text is "not a security boundary" | **No** |
| Neon ([guide](https://neon.com/docs/ai/neon-mcp-server)) | Branches and SQL by request. Tests use a local database (ARCH-101), so the project has no use for it | Can run SQL and change the structure. Neon itself says "Never connect MCP agents to production databases". Read-only mode would still show players' data | **No, never for the online database** |
| Vercel ([guide](https://vercel.com/docs/agent-resources/vercel-mcp), [tools](https://vercel.com/docs/agent-resources/vercel-mcp/tools)) | Reads logs and deployments. The owner can do that on the website, and an agent can with the `vercel` command | "The same access as your Vercel user account". Its groups of tools include environment variables, domains and purchases | **No** |
| Playwright ([readme](https://cdn.jsdelivr.net/gh/microsoft/playwright-mcp@main/README.md)) | A browser to click through. Playwright's makers recommend their command line tool for coding agents, because it uses fewer tokens. Written tests can also be repeated on each pull request | Every site the browser opens, and its logins. "Not a security boundary" | **No.** Use browser tests, and the command line tool to explore |
| Context7 ([privacy](https://context7.com/docs/security/data-privacy.md)) | Documentation of many libraries. A web search and the makers' own pages for the installed version do the same | Reads only. Gets the questions, keeps them without a name, and does not get the code. One more company, and texts from many sources | **No.** Look again if agents use outdated functions twice |
| Better Auth ([guide](https://better-auth.com/docs/ai-resources/mcp.md)) | Search in its own documentation, which is public as text too | The guide describes documentation only, no accounts. Low risk | **No for now.** The first one to add if building the login gets stuck on documentation |

- Servers connected to a person's own account can appear in a session anyway. Switch off those this project does not use, above all any that reach Vercel, Neon, mail or files.
- A new server needs a line here first: what it does that nothing else does, and what it can change.

## Existing skills

Install them for the person, not in this repository. Read the installed version first, since it can differ from what was read here. The specification wins over each of them.

| Skill, maker | Use | What was read |
| --- | --- | --- |
| [/code-review and /security-review](https://code.claude.com/docs/en/commands), Anthropic | On each change, and on login and permissions. They look for bugs and holes. Our own review looks at the specification | Their description. They come with Claude Code. Their full text was not read |
| [playwright-cli](https://raw.githubusercontent.com/microsoft/playwright-cli/main/skills/playwright-cli/SKILL.md), Microsoft | To look at the running app and its answers. Only if Playwright is chosen. Install with `--global`, because the normal way writes into `.claude/skills`. Never attach it to a person's own browser. Saved logins stay outside the repository | A summary of the skill and the readme. Not word for word, and not the extra files |
| [better-auth-best-practices](https://raw.githubusercontent.com/better-auth/skills/main/better-auth/best-practices/SKILL.md), Better Auth | While building the login in turn 2. Do not let it change the database directly: changes are numbered files (ARCH-9). Skip its hint to add the MCP server | A summary in a copy from October. The rest of the collection was not read |
| [systematic-debugging](https://github.com/obra/superpowers), Superpowers | When a test fails and the cause is not clear | The main file in full, from an installed copy. Not its extra files |
| vercel-react-best-practices, [Vercel](https://www.skills.sh/vercel-labs/agent-skills/vercel-react-best-practices) | Optional, for speed (ARCH-80 to ARCH-88). Only if React is chosen | Only the overview. **Not to be used before someone has read it** |

**Not used**

- [neon-postgres](https://raw.githubusercontent.com/neondatabase/agent-skills/main/skills/neon-postgres/SKILL.md) by Neon (summary read). It fetches the connection string of the online project and tests changes on a branch of the online data. That goes against ARCH-101 and DATA-65.
- `test-driven-development` from Superpowers (first part read). There one agent writes test and code. Here two do.
- `frontend-design` by Anthropic (read in full). It looks for a new style, but ours is approved in `docs/design/look.md`.
- `accessibility-review` from Anthropic's design plugin (read in full). It checks WCAG 2.1. We need 2.2.

## Project skills

`CLAUDE.md` says that these things must happen. The skills say how. Their steps would cost room in every session, but are needed only at certain moments.

| Skill | Moment | Why it is not a line in `CLAUDE.md` | What a skipped step costs |
| --- | --- | --- | --- |
| [spec-tests](../../.claude/skills/spec-tests/SKILL.md) | Start of each part | Needs its own context without code, and eight steps | Tests that repeat the mistake of the code |
| [break-rules](../../.claude/skills/break-rules/SKILL.md) | End of each turn | A strict order of break, test, put back | A broken rule stays in, or a crash counts as proof |
| [spec-review](../../.claude/skills/spec-review/SKILL.md) | Before the owner's review | Needs a fresh context and a verdict for each id | A missing rule that nobody mentions |
| [player-view](../../.claude/skills/player-view/SKILL.md) | Changes to anything hidden, end of turns 2 and 3 | Several accounts, markers and a comparison | A leak, or an empty search in a broken recording |

None of them commits, deploys or sends. A later skill that does gets `disable-model-invocation: true`, so that only a person can start it. They have not been tried yet, because no code exists. Correct them after their first use in turn 1.

## Which jobs stay sub-agents

A sub-agent needs one of three reasons: parallel work, fresh eyes, or rules that conflict. Everything else is done by the lead agent in one session.

| Job | Reason |
| --- | --- |
| Writing tests (`spec-tests`) | Conflicting rules: it must not see code |
| Reviewing (`spec-review`), and testing DoD items at the end of a turn | Fresh eyes. `spec-tests` and `spec-review` start in their own context by themselves (`context: fork`) |
| Building parts that share no file and whose interface is settled | Parallel work |

## Sources

All pages were read on 27 December 2026 through a reading tool that serves stored and shortened copies, some of them weeks old. Quotes should be checked before anyone relies on them. The course's lessons 7 and 9 gave the advice on skills, agents and tools. More: [skills in Claude Code](https://code.claude.com/docs/en/skills), [Neon on agents and online databases](https://neon.com/faqs/safe-connect-claude-code-cursor-production-database), [Playwright's command line tool](https://playwright.dev/docs/getting-started-cli), [Neon's skills](https://neon.com/docs/ai/agent-skills.md).
