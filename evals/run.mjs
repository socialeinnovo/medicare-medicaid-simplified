// Public accuracy test set. Each line of evals/cases.jsonl is a question, the
// tool that answers it, and what the answer must contain (the topic, the
// "what you pay" text, the cited page). Anyone can add a line.
//   node evals/run.mjs           (build the database first: npm run build:db)
import fs from "node:fs";
import path from "node:path";
import { ROOT, openDb } from "../lib/db.mjs";
import * as q from "../mcp/queries.mjs";

const tools = { find_coverage: q.findCoverage, plan_changes: q.planChanges, explain_term: q.explainTerm,
                list_plans: q.listPlans, extra_help_programs: q.extraHelp, search_sources: q.searchSources };
const db = openDb(undefined, { readOnly: true });
const cases = fs.readFileSync(path.join(ROOT, "evals", "cases.jsonl"), "utf8").split("\n").filter(Boolean).map(JSON.parse);

let passed = 0, known = 0;
for (const c of cases) {
  const r = tools[c.tool](db, c.args);
  const e = c.expect;
  const errs = [];
  const first = r.answers && r.answers.find((a) => a.answered);
  if ("answered" in e && r.answered !== e.answered) errs.push(`answered ${r.answered}`);
  if (e.topic_id && r.topic_id !== e.topic_id) errs.push(`topic ${r.topic_id}`);
  if (e.you_pay && !(first && first.you_pay && first.you_pay.includes(e.you_pay))) errs.push(`you_pay "${first && first.you_pay}"`);
  if (e.page && !(first && first.citation && first.citation.page === e.page)) errs.push(`page ${first && first.citation && first.citation.page}`);
  if (e.plans_answered !== undefined && r.answers.filter((a) => a.answered).length !== e.plans_answered) errs.push("plans answered");
  if (first && !(first.citation && first.citation.quote)) errs.push("answer without a quoted source");
  if (e.changes !== undefined && r.changes.length !== e.changes) errs.push(`changes ${r.changes.length}`);
  if (e.includes_topic && !r.changes.some((x) => x.topic_id === e.includes_topic)) errs.push(`no change for ${e.includes_topic}`);
  if (e.term_id && !(r.found && r.terms[0].term_id === e.term_id)) errs.push(`term ${r.found && r.terms[0].term_id}`);
  if (e.plan_ids && JSON.stringify(r.map((p) => p.plan_id).sort()) !== JSON.stringify([...e.plan_ids].sort())) errs.push(`plans ${r.map((p) => p.plan_id)}`);
  if (e.program_ids && JSON.stringify(r.programs.map((p) => p.program_id)) !== JSON.stringify(e.program_ids)) errs.push(`programs ${r.programs.map((p) => p.program_id)}`);
  if (e.may_already_have && !r.programs.find((p) => p.program_id === e.may_already_have).may_already_have) errs.push(`no "already have" for ${e.may_already_have}`);
  if (!errs.length) passed++;
  else if (c.known_issue) { known++; console.log(`KNOWN ${c.id}: ${errs.join(", ")} (${c.known_issue})`); }
  else console.log(`FAIL  ${c.id}: ${errs.join(", ")}`);
}
console.log(`${passed} of ${cases.length} eval cases passed` + (known ? `, ${known} known issue` : ""));
process.exit(passed + known === cases.length ? 0 : 1);
