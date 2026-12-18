---
name: plan-changes
description: Explain what changes in a person's Medicare or Medicaid plan next year (the "Upcoming changes" button), in plain English or Spanish, with the old and new document quotes. Use when someone asks what is different next year, about their Annual Notice of Change, or about January changes.
---

# Upcoming plan changes

## Steps

1. Find the person's plan with `list_plans` if you don't know it.
2. Call `plan_changes` with `plan_id`, `lang`, and `to_year` if they asked
   about a specific year (otherwise the latest year in the database).
3. If there are no changes, say that nothing in the database changed for
   that plan, and suggest they also read the Annual Notice of Change their
   plan mails each fall (`explain_term` "anoc" gives the plain meaning).

## How to answer

- Lead with the number of changes and the one that costs them more, if any.
- For each change, one line: what it is, **before** → **after** using the
  `you_pay` text exactly as returned.
- Under each, the two sources: document, page and quote for the old year and
  for the new year.
- Changes that cost more and changes that cost less get equal weight. Don't
  call a change good or bad for them; just say what it is.

## Never

- Never suggest switching plans. If they want to compare or switch, point to
  a free SHIP counselor (SHINE in Florida) or 1-800-MEDICARE, and mention that
  open enrollment runs October 15 to December 7.
- Never state a change that is not in a tool result.
