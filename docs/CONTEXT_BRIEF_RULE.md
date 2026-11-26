# The context brief: the Brain's view of the whole product (owner rule, 2026-11-26)

The owner said (2026-11-26): "the Context_brief.md must be updated in real time as you go where this context is the brain's access so it can see the product as a whole and have a better judgement and understanding of our product so it can better plan and distribute work on the rest of the models. You should also reference the context_brief.md yourself as you go so it can act like your memory."

## 0. What it is, in one paragraph

`docs/CONTEXT_BRIEF.md` is the one committed page that describes the product as it is **today**: what it is for, who uses it, every module and its status, the data and permission model, the hosts and environments, how work ships, the decisions the owner made, what is in flight and the traps. The Brain (a cheap model on OpenRouter) cannot read the repository, so this page, plus the few files named for an issue, is **all it knows** (the Brain and muscle docs). The orchestrating agent reads the same page at the start of every session and before every plan, so it doubles as the project's shared memory. A stale brief makes the Brain plan against a product that no longer exists.

## 1. The rules

1. **It lives at `docs/CONTEXT_BRIEF.md`** and is created by the bootstrap (the Legion Agent Intelligence bootstrap) the day the project starts, beside `docs/BRAIN_CONSTRAINTS.md` (the hard limits the Brain must respect).
2. **Real-time updates, same commit.** Any change to a module, route, tab, table, role or permission, host, environment variable name, integration, plan, rule or owner decision updates the brief **in the same commit**, exactly like Patch Notes. A commit that changes behaviour without touching the brief carries the trailer `Context-Brief: none - <reason>` (refactors, tests, copy fixes). The checker enforces it (section 5).
3. **The orchestrator reads it, every time.** Start of a session: read the whole brief, then the open items. Before writing a plan or a lane brief: re-read the sections the work touches and correct the plan against them. After a context compaction: re-read it first. When the brief and the code disagree, the code wins: fix the brief in the same step and say so.
4. **Every lane brief quotes from it.** A lane's context pack names the brief sections that apply (modules touched, constraints) so lanes inherit the same picture the Brain had.
5. **The Brain always receives it.** `plan-issue` and `swarm` load it first; a plan run that did not load the brief is invalid.
6. **It describes the present, never the past or the wish.** Shipped on production is `live`; on staging only is `staging`; built behind a flag is `flagged`; planned is `planned` with its issue number; never built features are not listed as modules. History lives in git and the changelog at the bottom (one line each, newest first, last 30 kept).
7. **Truth first.** Every line is checked against the code or the live app. No invented numbers, features or integrations. If a fact is unknown it says `UNKNOWN (ask the owner)`; never a guess.
8. **No secrets, no customer data.** Env var names only, never values; placeholders for people. The page is sent to an outside model on every plan.
9. **Compact and scannable.** Target 25 to 45 KB, hard cap 60 KB (the Brain's input budget is 140,000 characters including the named files). Tables and short bullets, file paths for deep detail instead of pasted code. When it grows, move detail to `docs/` pages and keep a pointer.
10. **It carries its own freshness stamp.** The first lines say `Last updated: YYYY-MM-DD at <short sha>`. Whoever updates it moves the stamp.

## 2. Required sections (the checker verifies the headings exist)

1. **Product**: what it is, who it is for, the win (one line), the owner.
2. **Users, roles and plans**: who signs in, the roles, the plan tiers and what each includes (read from the catalog, no typed prices).
3. **Modules**: a table: module, route or tab, purpose, status (`live`, `staging`, `flagged`, `planned #N`), key files, owner issue.
4. **Architecture and data**: stack, hosts, auth planes, tenancy rule, the main tables by module, shared services (mail, billing, files), background work (cron, queue).
5. **Environments and hosts**: staging and production URLs, backends, how deploys go, what must never cross.
6. **How work ships**: issue, branch, plan, lanes, gate, review, PR, Dev, production OK (point to AGENTS.md; do not copy it).
7. **Rules the Brain must respect**: the ten or so constraints that change a plan (point to `docs/BRAIN_CONSTRAINTS.md`).
8. **Models and cost**: the Brain and swarm rosters and prices, how to check them, what is forbidden.
9. **Owner decisions**: dated, one line each, with the owner's words where they matter.
10. **In flight**: open issues and runs, branch, state, what is blocked on the owner.
11. **Known traps**: short, from incidents (what failed, how to avoid it).
12. **Change log**: one line per update, newest first.

## 3. Who updates what, when

| Event | Update |
|---|---|
| New or changed module, tab, route, integration | Modules table, Architecture, Change log |
| Schema change | Architecture and data (the table list), Change log |
| New role, permission, plan or limit | Users, roles and plans |
| New host, env var name, deploy step | Environments, How work ships |
| Owner decision or standing rule | Owner decisions (date and words) |
| Run starts, finishes, blocks | In flight |
| Incident or root cause | Known traps |
| Roster or price change | Models and cost |

The orchestrator makes the edit in the lane's commit (lanes never edit the brief: it is a shared file with one owner, like the Patch Notes registry). Lane reports list `Brief:` lines (what should change); the orchestrator folds them.

## 4. Keeping it cheap

The brief is read on every plan. Short is a feature: a Brain that has to wade through 140 KB of history plans worse and costs more. Prefer a table row to a paragraph, a path to a code block, and delete a line the moment it is untrue.

## 5. Enforcement

- `scripts/check-context-brief.mjs` (copied into the project by the bootstrap, or run from the Legion folder): checks the file exists, has every required heading, a freshness stamp whose sha exists, no `{{placeholders}}`, no obvious secret shapes, size within the cap, and how many commits touched code since the stamp (warning at 10, failure at 25).
- `--diff <base>` mode (for CI and the gate): fails when the diff changes product code but neither the brief nor a `Context-Brief: none - <reason>` trailer is present.
- The project gate and CI run the check. A red check is fixed, never skipped (pr-flow rule).
- A monthly sweep re-reads the brief against the live app and the code, and deletes untrue lines.

## 6. Never

Let the brief lag a shipped change. Copy secrets or customer data into it. List an unbuilt feature as a module. Paste code into it. Plan an issue without it. Let two sources of truth grow (the brief points at AGENTS.md and the rule files, it does not duplicate them).
