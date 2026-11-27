# GitHub work hygiene: the loop in one page (owner rule, 2026-11-24, made standard 2026-11-26)

The owner said (2026-11-24): "whenever there's anything to test on DEV create a PR for me to merge this way I can just merge it when I am done testing ... you work on an issue > commit to dev with a PR > I test > close issue when PR is merged. If otherwise tweak the PR > I test > merge > clean." And: "in PRs ensure we go through CI/CD and test everything, if anything fails then you have to address it and keep looping until it's working."
On 2026-11-26 the owner asked that every rule file an agent follows live in the Legion repo and in every project, "to follow a consistent clean work". This page is the short form; the full text a project follows is its own `.claude/rules/pr-flow.md`, written from [`templates/project/rules/pr-flow.md.tmpl`](../templates/project/rules/pr-flow.md.tmpl).

## The loop

```text
roll call  ->  issue  ->  branch  ->  plan + lanes  ->  gate  ->  PR  ->  CI loop  ->  Dev  ->  owner tests
                                                                                           |
                       merge (owner)  ->  clean   <------  feedback: tweak the SAME PR  <--+--  drop: close, quote, delete
```

1. **Roll call.** List the open issues (`#number  title`) and name the one this work belongs to. None: file it first with the owner's words and acceptance criteria.
2. **Branch** `<issue>-<slug>` from the staging branch. Never commit to the staging or default branch.
3. **Build** by plan and file-disjoint lanes; commit by blob; run the gate in a clean worktree at the committed sha, typecheck forced.
4. **PR early**, as soon as something can be tested on Dev: base the staging branch, `Closes #N`, the body from the PR template (what changed, WHAT TO TEST with links, evidence, migrations, Patch Notes, purge list, cost note, owner decisions, and what was NOT verified).
5. **CI loop**: everything runs (lint, forced typecheck, tests, build, project checks). Anything red is fixed at the root cause on the same branch and re-run; never skip, loosen or bypass. A standing watcher (`scripts/ci-watch.sh`) reports each finished check; the owner hears "ready" only when CI is green on the head commit and Dev is READY.
6. **Dev**: deploy that PR's head sha (backend first), only a sha GitHub has seen. Comment the revision and URL on the PR.
7. **The owner merges.** The agent never merges and never closes an issue before its PR is merged. Feedback goes on the same PR; dropped work closes with a quote.
8. **Clean**: confirm Dev has the merge, delete branches and worktrees (Windows build folders only with `worktree-cleanup.ps1`), update the ledgers, save new rules as memory notes.

## Stacked PRs and production

- Work that depends on an unmerged PR stacks on its branch. **When the base merges, retarget every stacked PR to the staging branch at once**, re-run CI, redeploy to Dev.
- Production is separate: a release PR from the staging branch into the default branch, the owner's explicit OK for that batch, backend first. A merged PR is never production approval.

## Where it is enforced

| Piece | Where |
|---|---|
| The rule text | `.claude/rules/pr-flow.md` (bootstrap id `rule-pr-flow`) |
| CI jobs `lint`, `typecheck`, `test`, `build` | `.github/workflows/ci.yml` (id `ci-workflow`); branch protection must require these names |
| PR body headings | `.github/pull_request_template.md` (id `pr-template`) |
| Standing CI watcher | `scripts/ci-watch.sh` (id `script-ci-watch`) |
| Patch Notes and context brief checks | `scripts/check-patch-notes.mjs`, `scripts/check-context-brief.mjs` |
| The other standing rules | `.claude/rules/` ([rules index in AGENTS.md section 12](../templates/project/AGENTS.md.tmpl)) |

Setup proof for a new project: [`templates/checklists/new-project-setup.md`](../templates/checklists/new-project-setup.md) section 11b.
