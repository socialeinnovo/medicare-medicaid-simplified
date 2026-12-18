# Architecture

## The idea

A person finds what their plan covers in one of three ways:

- **Left side:** tap a part of the body, then a service (cataract surgery,
  hearing aids).
- **Right side:** buttons such as Benefits and Upcoming changes, or a need
  with no body part (prescriptions, a ride).
- **Chat:** ask in their own words, in English or Spanish.

All three ask the same database through the same tools, so they give the
same answer with the same citation.

```
 body map ─┐
 buttons  ─┼──> MCP tools (mcp/) ──> queries (mcp/queries.mjs) ──> db/portal.sqlite
 chat     ─┘        ▲                                                   ▲
                    │ skills/ tell the AI how to use them                │
                    │                                    ingest/ loads CMS and state files
```

## Folders

| Folder | What it is |
| --- | --- |
| `index.html`, `app.js`, `styles.css`, `data/plans.js` | The web page. Still at the root so the live GitHub Pages link keeps working. Moves to `web/` once it reads from the API instead of `data/plans.js`. |
| `db/schema.sql` | Tables: `plans`, `benefits`, `sources`, `topics`, `areas`, `services`, `terms`, and the `benefit_changes` view |
| `db/build.mjs` | Builds `db/portal.sqlite` from the sample plans and `db/seed/` |
| `db/seed/` | Made-up 2026 rows (so "upcoming changes" has something to compare) and the draft glossary |
| `ingest/` | Loaders for public data. `SOURCES.md` lists every source and its status. |
| `lib/db.mjs` | Opens the database; text normalizing shared with `app.js` |
| `mcp/server.mjs` | MCP server (stdio). Tools listed below. |
| `mcp/queries.mjs` | The queries behind every tool. Evals and, later, the web API use these too. |
| `skills/` | Claude skills: `explain-coverage` and `plan-changes` |
| `evals/` | Public accuracy test set (`cases.jsonl`) and its runner |
| `tools/` | The original smoke test and screenshot script |

## MCP tools

| Tool | Used by | Returns |
| --- | --- | --- |
| `list_plans` | Step 2, chat | Plans that fit Medicare, Medicaid or both |
| `list_topics` | Common questions list | The questions the database can answer |
| `body_area_services` | Left side | Body areas, needs with no body part, and each area's services |
| `find_coverage` | Answer page, chat | Answer, what you pay, and the cited page and quote, per plan |
| `plan_changes` | Upcoming changes button | Before and after, with both citations |
| `explain_term` | Glossary, chat | Plain-language meaning in English or Spanish |
| `search_sources` | Chat fallback | Matching paragraphs from the documents |
| `extra_help_programs` | Extra help page | Programs to apply for or qualify for, who to call, questions to ask |

Every tool is read-only. None recommends a plan.

## Rules the design keeps

1. **No answer without a source.** Every `benefits` row points at a `sources`
   row with the exact words. The evals fail if an answer has no quote.
2. **Say "I don't know".** When nothing matches, the tools say so.
3. **Explain, never sell.** No ranking, no enrollment. Refer to Member
   Services, a SHIP counselor (SHINE in Florida) or 1-800-MEDICARE.
4. **Bilingual.** Answers in English and Spanish; quotes stay as written.
5. **Same answer every time.** The AI writes the sentence around the answer;
   the facts come from the database.

## Next steps

1. ~~Map the CMS PBP tables for Miami-Dade~~ Done for 2027 (95 plans). Next:
   stand-alone Part D plans, Broward and Palm Beach, more topics.
2. A small HTTP API over `mcp/queries.mjs`, and switch the web page to it.
3. Add the chat panel on the right, using the MCP tools.
4. Florida Medicaid handbooks.
5. Have a SHIP counselor review the glossary and the answer wording.
