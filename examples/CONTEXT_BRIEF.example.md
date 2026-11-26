# {{PROJECT_NAME}} context brief (read by the Brain on every plan)

Last updated: {{DATE}} at (set on first commit)
Rule: `doctrine/context-brief.md` in the Legion repo. Update this page in the same commit as any change a plan would care about. Present tense only. No secrets, no customer data.

## Product
{{PURPOSE}}
- Owner: {{OWNER}}
- A win is: {{WIN_DEFINITION}}

## Users, roles and plans
UNKNOWN (ask the owner): who signs in, the roles, the plan tiers. Prices are read from the plan catalog, never typed here.

## Modules
| Module | Route or tab | Purpose | Status | Key files | Issue |
|---|---|---|---|---|---|
| (add one row per module as it is built; status is live, staging, flagged or planned #N) | | | | | |

## Architecture and data
- Stack: {{STACK}}
- Tenancy rule: UNKNOWN (ask the owner). Auth planes: UNKNOWN.
- Main tables by module: (list as they are created)
- Shared services and background work: (mail, billing, files, cron, queue)

## Environments and hosts
- Staging: {{STAGING_URL}} (backend {{STAGING_BACKEND}}, hosting {{STAGING_WEB_PROJECT}})
- Production: {{PROD_URL}} (backend {{PROD_BACKEND}}, hosting {{PROD_WEB_PROJECT}})
- Local development uses {{LOCAL_BINDING}}, never production. Staging and production never share data.

## How work ships
See `AGENTS.md` sections 3 and 4 (gate, deploy order). One line here of what is special about this project.

## Rules the Brain must respect
See `docs/BRAIN_CONSTRAINTS.md`. The three that change plans most: (fill in).

## Models and cost
Brain and swarm rosters and prices: run the project's price check (see the Legion `resources/brain-and-muscle.md`). Never Opus or Grok on the swarm gateway. OpenRouter is pre-approved for brain, swarm and coding work.

## Owner decisions
- {{DATE}}: project started under the Legion method. (add dated one-liners with the owner's words where they matter)

## In flight
Nothing yet. (issue, branch, state, blocked on the owner)

## Known traps
None recorded yet. (what failed, how to avoid it)

## Change log
- {{DATE}}: brief created by the bootstrap.
