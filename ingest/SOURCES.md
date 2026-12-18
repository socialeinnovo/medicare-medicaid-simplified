# Data sources

What the portal needs, where it comes from, and whether it is loaded yet.
All of these are public. None needs permission except Blue Button.

| Need | Source | Publisher | Status |
| --- | --- | --- | --- |
| Every Medicare Advantage and Part D plan's benefits and costs | Plan Benefit Package (PBP) benefits files, yearly | CMS, [Medicare Advantage/Part D contract and enrollment data](https://www.cms.gov/data-research/statistics-trends-and-reports/medicare-advantagepart-d-contract-and-enrollment-data) and the MA benefits pages on cms.gov | **Loaded for Miami-Dade, 2026 and 2027** (`ingest/cms-county.mjs`). Raw loader also in `ingest/cms-pbp.mjs`. |
| Which plans are sold in which county, premiums, star ratings | Landscape files, yearly ([page](https://www.cms.gov/medicare/prescription-drug-coverage/prescriptiondrugcovgenin)) | CMS | **Loaded for Miami-Dade, 2026 and 2027** |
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

## Building real plans for a county

```
curl -LO https://www.cms.gov/files/zip/pbp-benefits-2027.zip
curl -LO https://www.cms.gov/files/zip/pbp-benefits-2026.zip
curl -LO https://www.cms.gov/files/zip/cy2027-landscape-202612.zip
curl -LO https://www.cms.gov/files/zip/cy2026-landscape-202609.zip
node ingest/cms-county.mjs --state FL --county Miami-Dade \
  --year 2027 --pbp pbp-benefits-2027.zip --landscape cy2027-landscape-202612.zip \
  --prev-year 2026 --prev-pbp pbp-benefits-2026.zip --prev-landscape cy2026-landscape-202609.zip
npm run build:db
```

The landscape file names change with each monthly update; take the newest from
the landscape page. This writes `data/real/fl-miami-dade-2027.js` (the web
page) and `.json` (the database). It covers individual Medicare Advantage
plans (HMO, HMO-POS, PPO and their special needs versions). Not yet covered:
stand-alone Part D drug plans, Medigap, employer plans, PACE, and Florida
Medicaid plans.

What each answer is built from:

| Topic | CMS source |
| --- | --- |
| What coverage do I have | Landscape: premium, MOOP, star rating; PBP Section D: Part B premium reduction |
| Doctor, referral | PBP B-7a primary care, B-7d physician specialist |
| Emergency room | PBP B-4a |
| Dental | PBP B-16b preventive, B-16c comprehensive |
| Eyeglasses, glaucoma | PBP B-17a eye exams, B-17b eyewear |
| Cataract surgery | PBP B-9b ambulatory surgical center, B-9a outpatient hospital |
| Hearing aids | PBP B-18b |
| Rides | PBP B-10b transportation |
| Over-the-counter | PBP B-13b, or Section D combined benefits |
| Prescriptions | PBP `pbp_mrx_tier` (standard retail, 1 month), Landscape deductible |
| Who to call | PBP Section A member phone |

For D-SNPs, CMS files cost sharing as if Medicaid did not exist. The answers
add a note that Medicaid usually pays it for people with full Medicaid or QMB.
