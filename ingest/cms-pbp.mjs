// Loads a CMS Plan Benefit Package (PBP) benefits file into the database.
//
//   node ingest/cms-pbp.mjs --year 2027 --zip ~/Downloads/pbp-benefits-2027.zip
//   node ingest/cms-pbp.mjs --year 2027 --url <link to the zip on cms.gov>
//   add --only pbp_Section_A,pbp_b7   to load just some of the files
//
// CMS publishes the PBP benefits files every year (see ingest/SOURCES.md).
// The zip holds tab-delimited .txt files, one per section of the plan benefit
// package, sometimes inside a second zip. This script copies each file as it
// is into a table named cms_pbp_<file> (every column kept as text, plus a
// "year" column), and logs it in cms_files. It does not interpret the
// columns yet: mapping them onto the benefits table is the next step, once
// the column names have been checked against the CMS data dictionary that
// ships in the same zip.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import AdmZip from "adm-zip";
import { DB_PATH, openDb } from "../lib/db.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) =>
  a.startsWith("--") ? [...acc, [a.slice(2), all[i + 1] && !all[i + 1].startsWith("--") ? all[i + 1] : true]] : acc, []));
const year = Number(args.year);
if (!year || (!args.zip && !args.url)) {
  console.error("Usage: node ingest/cms-pbp.mjs --year 2027 (--zip file.zip | --url https://...) [--only a,b]");
  process.exit(1);
}
if (!fs.existsSync(DB_PATH)) { console.error("Build the database first: npm run build:db"); process.exit(1); }

let zipPath = args.zip && args.zip.replace(/^~/, os.homedir());
if (args.url) {
  zipPath = path.join(os.tmpdir(), `pbp-${year}.zip`);
  console.log(`Downloading ${args.url}`);
  const res = await fetch(args.url);
  if (!res.ok) { console.error(`Download failed: HTTP ${res.status}`); process.exit(1); }
  fs.writeFileSync(zipPath, Buffer.from(await res.arrayBuffer()));
}

const only = args.only ? String(args.only).split(",").map((s) => s.trim().toLowerCase()) : null;
const tableName = (file) => "cms_pbp_" + path.basename(file, path.extname(file)).toLowerCase().replace(/^pbp_/, "").replace(/[^a-z0-9]+/g, "_");
const colName = (c, i) => (c.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || `col_${i}`);

// Collect .txt entries, opening zips inside the zip as well.
function textEntries(zip, out = []) {
  for (const e of zip.getEntries()) {
    if (e.isDirectory) continue;
    if (/\.zip$/i.test(e.entryName)) textEntries(new AdmZip(e.getData()), out);
    else if (/\.txt$/i.test(e.entryName)) out.push(e);
  }
  return out;
}

const db = openDb();
db.exec(`CREATE TABLE IF NOT EXISTS cms_files (
  table_name TEXT NOT NULL, file TEXT NOT NULL, year INTEGER NOT NULL, rows INTEGER NOT NULL,
  origin TEXT NOT NULL, loaded_at TEXT NOT NULL, PRIMARY KEY (table_name, year))`);

const entries = textEntries(new AdmZip(zipPath))
  .filter((e) => !only || only.some((o) => path.basename(e.entryName).toLowerCase().startsWith(o.toLowerCase())));
if (!entries.length) { console.error("No matching .txt files in the zip."); process.exit(1); }

for (const e of entries) {
  // CMS text files are Windows-1252; latin1 reads them without losing bytes.
  const lines = e.getData().toString("latin1").split(/\r?\n/).filter((l) => l.length);
  if (lines.length < 1) continue;
  const header = lines[0].split("\t");
  const seen = new Map();
  const cols = header.map((c, i) => {
    let n = colName(c, i);
    if (n === "year") n = "src_year";
    const k = seen.get(n) || 0; seen.set(n, k + 1);
    return k ? `${n}_${k}` : n;
  });
  const table = tableName(e.entryName);
  const existing = db.prepare("SELECT name FROM pragma_table_info(?)").all(table).map((r) => r.name);
  if (!existing.length) {
    db.exec(`CREATE TABLE "${table}" (year INTEGER NOT NULL, ${cols.map((c) => `"${c}" TEXT`).join(", ")})`);
  } else {
    for (const c of cols) if (!existing.includes(c)) db.exec(`ALTER TABLE "${table}" ADD COLUMN "${c}" TEXT`);
  }
  db.exec("BEGIN");
  db.prepare(`DELETE FROM "${table}" WHERE year = ?`).run(year);
  const ins = db.prepare(`INSERT INTO "${table}" (year, ${cols.map((c) => `"${c}"`).join(", ")}) VALUES (?, ${cols.map(() => "?").join(", ")})`);
  let n = 0;
  for (const line of lines.slice(1)) {
    const v = line.split("\t");
    ins.run(year, ...cols.map((_, i) => (v[i] === undefined || v[i] === "" ? null : v[i])));
    n++;
  }
  db.prepare(`INSERT OR REPLACE INTO cms_files (table_name, file, year, rows, origin, loaded_at)
              VALUES (?, ?, ?, ?, ?, datetime('now'))`).run(table, e.entryName, year, n, args.url || path.basename(zipPath));
  db.exec("COMMIT");
  console.log(`${table}: ${n} rows`);
}
db.close();
