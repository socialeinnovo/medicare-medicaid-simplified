# Medicare and Medicaid, Simplified (demo)

A free, bilingual tool that reads your own plan documents and tells you what is
covered and what you pay, with the page the answer came from. Same answer every
time.

This repository is a clickable concept demo. It uses three made-up plans and
fourteen prepared questions in English and Spanish. It does not call an AI model
and cannot read real documents yet.

## What the demo shows

The flow has four steps.

1. **What do you currently have?** Check Medicare, Medicaid, or both. There is
   help for people who are not sure.
2. **Select your plans.** The page lists the sample plans that fit step 1.
   Someone with both can pick one plan that covers both, or one plan for each.
3. **What do you need care for?** Two panels side by side. On the left, tap a
   part of the body on a front and back picture (or check it on the list under
   the picture), then pick a service such as "Cataract surgery". On the right,
   type what you are looking for, or pick a need that has no body part, such as
   prescriptions or a ride. Any one of the three works.
4. **Your answer.** A plain explanation, a clear "what you pay" line, and the
   page of the plan document it came from with the exact sentence highlighted.
   From here you can pick another need, type another question, or choose from a
   list of common questions.

Eyes, ears, and mouth and teeth have their own service lists. The other parts
of the body share a general list (doctor or specialist, referral, emergency
room, prescriptions) for now.

The picture is for finding coverage, not for describing symptoms. The tool
explains what a plan covers. It does not say what is wrong or what care someone
needs.

Also:

- After picking plans, **View all my benefits** lists every benefit with what you pay
  and a link to the page. **Extra help you may qualify for** shows programs you
  have to apply for, with who to call and the questions to ask. Those are real
  programs and phone numbers (Florida), unlike the sample plans.

- Switch between English and Spanish at any time. The explanation changes
  language; the source document stays as written.
- Pick two plans and each answer shows what both documents say, one after the
  other.
- Ask something the documents do not cover (try "acupuncture") and the tool
  says it has no answer instead of guessing.

The three sample plans:

| Plan | For people with | Document |
| --- | --- | --- |
| Demo Health Dual Plus (HMO D-SNP) | Medicare and Medicaid | Evidence of Coverage |
| Demo Health Advantage (HMO) | Medicare | Evidence of Coverage |
| Demo State Health Plan | Medicaid | Member Handbook |

## Run it

No build step and no dependencies. Open `index.html` in a browser.

Optional local server:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Put it online (GitHub and Vercel)

1. Create a new public repository on GitHub, for example `medicare-simplified`.
2. From this folder:

   ```
   git init
   git add .
   git commit -m "Concept demo"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/medicare-simplified.git
   git push -u origin main
   ```

3. In Vercel choose Add New, then Project, and import the repository.
   Framework preset: Other. Leave the build command and output directory empty.
   Deploy.
4. Use the Vercel URL and the GitHub URL as your public links.

GitHub Pages also works: repository Settings, Pages, deploy from the `main`
branch, root folder.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The page |
| `styles.css` | All styling |
| `app.js` | The four steps, the body picture and its tap areas, language switch, question matching, rendering |
| `data/real/` | Real plans built from CMS files by `ingest/cms-county.mjs` (generated, don't edit) |
| `data/how-it-works.js` | The "How do Medicare and Medicaid work?" explainer under the intro, in English and Spanish |
| `data/programs.js` | Real programs that need their own sign-up (Extra Help, Medicare Savings Programs, Medicaid, SNAP, long-term care at home, plan extras), with who to call and what to ask |
| `body.js` | The male and female figures, front and back, for step 3 |
| `data/plans.js` | The questions, three fictional plans with their document pages and answers, and the body areas with their services |
| `tools/check.js` | Smoke test for the data and the question matching |
| `db/`, `ingest/`, `lib/`, `mcp/`, `skills/`, `evals/` | The database, data loaders, MCP server, Claude skills and accuracy tests. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). |
| `tools/screenshot.py` | Clicks through the whole flow in Chrome and regenerates the images in `preview/` |
| `preview/` | Screenshots of the demo |
| `LICENSE` | MIT license |

## Change the content

Everything the demo says about the plans lives in `data/plans.js`.

- `TOPICS` holds the questions in both languages and the keywords (`kw`) that
  match a typed question to a topic.
- `PLANS` holds the plans. Each plan has `has` (who it is for: `medicare`,
  `medicaid`, or both), its document `pages` (each paragraph has an `id`), and
  `answers`: one per topic, with the answer and the "what you pay" line in both
  languages and a `cite` that points at one page and paragraph.

- `AREAS` holds the parts of the body on step 3. Each area has a label in both
  languages and a list of services, and each service points at a topic. Areas
  marked `detailed` have their own list.
- `NEEDS` holds the needs with no body part. Each points at a topic.

The figures are drawn in `body.js`; the tap areas and labels are in `bodySvg()`
in `app.js`. A small Male / Female switch in the corner of the picture picks
the figure, and the choice is remembered. To make a new area tappable, add it
to `AREAS` and add a shape for it in `bodySvg()`.

To add a plan, copy one of the three, give it a new `id`, and write its pages
and answers. Step 2 picks it up from `has`.

After editing, run the checks:

```
node tools/check.js
```

To refresh the screenshots (needs Python with Playwright and Google Chrome):

```
python3 tools/screenshot.py
```

Interface text (buttons, headings, notices) is in the `UI` object at the top of
`app.js`.

## How the matching works today

`app.js` lowercases the typed question, strips accents, and counts keyword
phrases from each topic. The topic with the highest score wins. If nothing
matches, the page says the documents do not answer the question. This stands
in for the AI step and is not meant to scale.

## Real plans (Miami-Dade, 2027)

The page now uses real Medicare Advantage plans sold in Miami-Dade County in
2027: 95 plans, built from Medicare's public plan data (the CMS Plan Benefit
Package and Landscape files). Each answer shows the CMS file, section, fields
and values it came from, and "What changes in 2027" compares each plan with
2026. Florida Medicaid plans are still a sample. To rebuild or add a county,
see [ingest/SOURCES.md](ingest/SOURCES.md).

## Database and MCP server

The web page still reads `data/plans.js` directly. Behind it there is now a
database and an MCP server, so the body map, the buttons and an AI chat can
all give the same answer from the same source. See
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and
[ingest/SOURCES.md](ingest/SOURCES.md).

Needs Node.js 22.13 or newer.

```
npm install
npm run build:db     # builds db/portal.sqlite from the sample data
npm run evals        # accuracy test set
npm test             # smoke test, build, evals
```

To use the tools from Claude Code, open this folder; `.mcp.json` registers
the server. Any other MCP client can run `node mcp/server.mjs`.

## Planned

1. Read real plan documents (Evidence of Coverage, Summary of Benefits, cards)
   from a photo or PDF.
2. Answer with a small open model that runs on the person's own device where
   possible, always quoting the page.
3. Publish an accuracy test set so answers can be checked by anyone.
4. Ask for the person's ZIP code so the plan list only shows plans sold where
   they live, and look up whether a doctor takes Medicare or Medicaid.
5. Co-design with older adults and caregivers, starting in Miami-Dade.
6. Release the document reader and a plain-language benefits glossary as open
   source.

## What this is not

Not real plans, not real prices, not real phone numbers. Not medical, legal
or insurance advice. The tool will never sell or recommend a plan.

## License

MIT. See `LICENSE`.

Built by Rogelio Vargas, Sociale Innovo Labs.
