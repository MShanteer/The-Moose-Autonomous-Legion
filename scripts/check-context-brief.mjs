#!/usr/bin/env node
// Checks the project's docs/CONTEXT_BRIEF.md (doctrine/context-brief.md).
//   node check-context-brief.mjs [--file docs/CONTEXT_BRIEF.md] [--cap 60000] [--warn 10] [--fail 25] [--strict]
//   node check-context-brief.mjs --diff <base-ref>      CI mode: code changed => the brief or a "Context-Brief: none - <reason>" trailer must be in the range
// Exit 0 ok, 1 problem. Reads only files and git history. Never prints file contents beyond the offending heading or pattern name.
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const argv = process.argv.slice(2);
const opt = (f, d) => { const i = argv.indexOf(f); return i === -1 ? d : argv[i + 1]; };
const FILE = opt('--file', 'docs/CONTEXT_BRIEF.md');
const CAP = Number(opt('--cap', 60000));
const WARN = Number(opt('--warn', 10));
const FAIL = Number(opt('--fail', 25));
const DIFF = opt('--diff', null);
const strict = argv.includes('--strict');
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const problems = []; const warnings = [];

const DOC_ONLY = /^(docs\/|\.swarm\/|\.claude\/|\.github\/|tests?\/|README|CHANGELOG|AGENTS\.md|CLAUDE\.md|\.gitignore|package-lock\.json)/;

if (DIFF) {
  const files = git('diff', '--name-only', `${DIFF}...HEAD`).split('\n').filter(Boolean);
  const code = files.filter((f) => !DOC_ONLY.test(f));
  const touched = files.includes(FILE);
  const trailer = /^Context-Brief:\s*none\s*-\s*\S+/mi.test(git('log', '--format=%B', `${DIFF}..HEAD`));
  if (code.length && !touched && !trailer) problems.push(`${code.length} code file(s) changed but ${FILE} was not updated and no "Context-Brief: none - <reason>" trailer is present (doctrine/context-brief.md rule 2).`);
  report(); 
}

if (!existsSync(FILE)) { problems.push(`${FILE} is missing. Run the Legion bootstrap or copy templates/project/CONTEXT_BRIEF.md.tmpl.`); report(); }
const text = readFileSync(FILE, 'utf8');
const REQUIRED = ['Product', 'Users, roles and plans', 'Modules', 'Architecture and data', 'Environments and hosts', 'How work ships', 'Rules the Brain must respect', 'Models and cost', 'Owner decisions', 'In flight', 'Known traps', 'Change log'];
const heads = new Set([...text.matchAll(/^##\s+(.+?)\s*$/gm)].map((m) => m[1].trim()));
for (const h of REQUIRED) if (!heads.has(h)) problems.push(`missing section "## ${h}"`);
if (Buffer.byteLength(text) > CAP) problems.push(`brief is ${Buffer.byteLength(text)} bytes, over the ${CAP} cap: move detail to docs/ pages and keep pointers.`);
if (/\{\{[A-Z_]+\}\}/.test(text)) problems.push('unfilled {{PLACEHOLDER}} in the brief');
for (const [name, re] of [['private key block', /-----BEGIN [A-Z ]*PRIVATE KEY-----/], ['sk- style key', /\bsk-[A-Za-z0-9_-]{20,}/], ['bearer token', /\bBearer\s+[A-Za-z0-9._-]{24,}/], ['password assignment', /\b(password|secret|api[_-]?key)\s*[:=]\s*\S{8,}/i]]) {
  if (re.test(text)) problems.push(`looks like a secret (${name}): remove it, env var names only`);
}
const stamp = text.match(/^Last updated:\s*(\d{4}-\d{2}-\d{2})(?:\s+at\s+([0-9a-f]{7,40}))?/m);
if (!stamp) problems.push('missing "Last updated: YYYY-MM-DD at <sha>" line');
else if (stamp[2]) {
  try {
    git('cat-file', '-e', `${stamp[2]}^{commit}`);
    const since = git('log', '--format=%H', `${stamp[2]}..HEAD`, '--', '.', ':(exclude)docs', ':(exclude).swarm', ':(exclude)tests', ':(exclude).claude').split('\n').filter(Boolean).length;
    if (since >= FAIL) problems.push(`${since} code commits since the stamped sha ${stamp[2]}: the brief is stale (fail at ${FAIL}).`);
    else if (since >= WARN) warnings.push(`${since} code commits since the stamped sha ${stamp[2]}: update the brief soon (warn at ${WARN}).`);
  } catch { warnings.push(`stamped sha ${stamp[2]} is not in this repository (shallow clone, or rewritten history)`); }
} else warnings.push('the freshness stamp has no sha yet; set "at <short sha>" on the first commit');
report();

function report() {
  for (const w of warnings) console.log(`WARN: ${w}`);
  for (const p of problems) console.log(`FAIL: ${p}`);
  if (problems.length || (strict && warnings.length)) process.exit(1);
  console.log(`OK: ${FILE} ${DIFF ? 'is current for this diff' : 'passes'}.`);
  process.exit(0);
}
