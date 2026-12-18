# Data sources

What the portal needs, where it comes from, and whether it is loaded yet.
All of these are public. None needs permission except Blue Button.

| Need | Source | Publisher | Status |
| --- | --- | --- | --- |
| Every Medicare Advantage and Part D plan's benefits and costs | Plan Benefit Package (PBP) benefits files, yearly | CMS, [Medicare Advantage/Part D contract and enrollment data](https://www.cms.gov/data-research/statistics-trends-and-reports/medicare-advantagepart-d-contract-and-enrollment-data) and the MA benefits pages on cms.gov | Loader written (`ingest/cms-pbp.mjs`), loads raw tables. Mapping to `benefits` not done. |
| Which plans are sold in which county, premiums, star ratings | Landscape files, yearly | CMS | Not started |
| Drug lists and pharmacy costs | Prescription drug plan formulary, pharmacy network and pricing files | CMS | Not started |
| What Original Medicare covers, service by service | [Medicare Coverage API](https://api.coverage.cms.gov/) (NCDs and LCDs) | CMS | Not started |
| Plain-language explanations to check ours against | Medicare & You handbook (English and Spanish) | CMS | Not started |
| Doctors who take Medicare | NPPES NPI registry API, Care Compare provider data | CMS | Not started |
| Florida Medicaid plan benefits | Statewide Medicaid Managed Care plan member handbooks | Florida AHCA | Not started |
| A person's own Medicare claims (with their permission) | [Blue Button 2.0 API](https://bluebutton.cms.gov/production-access) | CMS | Needs CMS production approval. Later. |
| The person's own plan documents (EOC, ANOC, card) | Upload or photo, read on the device | The person | Planned |

## Loading the PBP benefits files

1. Download the benefits zip for a year from cms.gov.
2. Run `npm run build:db`, then
   `node ingest/cms-pbp.mjs --year 2027 --zip path/to/the.zip`
   (or `--url` with the file's link, from a network that can reach cms.gov).
3. Each text file becomes a `cms_pbp_<file>` table. Check `cms_files` for
   row counts. The data dictionary in the same zip names the columns.

The next step is a mapping script from those tables to `plans`, `benefits`
and `sources`, starting with Miami-Dade plans.
