// Builds db/portal.sqlite from scratch.
//   node db/build.mjs
// Loads the schema, the sample plans in data/plans.js (the same data the web
// page uses), the made-up 2026 rows in db/seed/demo-2026.json and the
// glossary in db/seed/glossary.json. Real CMS files are loaded afterwards by
// the scripts in ingest/.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { ROOT, DB_PATH, openDb, norm } from "../lib/db.mjs";

const out = process.argv[2] || DB_PATH;
fs.rmSync(out, { force: true });
const db = openDb(out);
db.exec(fs.readFileSync(path.join(ROOT, "db", "schema.sql"), "utf8"));

const win = {};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "data", "plans.js"), "utf8"), { window: win });
const { TOPICS, PLANS, AREAS, NEEDS } = win;
const yearOf = (doc) => Number((doc.match(/\b(20\d\d)\b/) || [])[1]);

const ins = (sql) => db.prepare(sql);
const addSource = ins(`INSERT INTO sources (id, kind, plan_id, year, document, page, section, title, text, url)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
const addPlan = ins(`INSERT INTO plans (id, year, name, medicare, medicaid, kind_en, kind_es, phone, demo)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`);
const addTopic = ins("INSERT INTO topics (id, q_en, q_es) VALUES (?, ?, ?)");
const addKw = ins("INSERT INTO topic_keywords (topic_id, keyword) VALUES (?, ?)");
const addBenefit = ins(`INSERT INTO benefits (plan_id, year, topic_id, answer_en, answer_es, pay_en, pay_es, source_id)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
const addArea = ins("INSERT INTO areas (id, label_en, label_es, detailed) VALUES (?, ?, ?, ?)");
const addService = ins("INSERT INTO services (area_id, label_en, label_es, topic_id, position) VALUES (?, ?, ?, ?, ?)");
const addTerm = ins("INSERT INTO terms (id, term_en, term_es, def_en, def_es, aliases) VALUES (?, ?, ?, ?, ?, ?)");

db.exec("BEGIN");
for (const t of TOPICS) {
  addTopic.run(t.id, t.q.en, t.q.es);
  for (const k of t.kw) addKw.run(t.id, norm(k));
}

for (const p of PLANS) {
  const year = yearOf(p.docTitle);
  addPlan.run(p.id, year, p.name, +p.has.includes("medicare"), +p.has.includes("medicaid"),
    p.kind.en, p.kind.es, p.phone || null);
  for (const pg of p.pages) for (const para of pg.paras) {
    addSource.run(`${p.id}:${year}:${para.id}`, "plan_document", p.id, year, p.docTitle,
      pg.page, pg.section || null, pg.title || null, para.text, null);
  }
  for (const [topic, a] of Object.entries(p.answers)) {
    addBenefit.run(p.id, year, topic, a.a.en, a.a.es, a.pay ? a.pay.en : null, a.pay ? a.pay.es : null,
      `${p.id}:${year}:${a.cite.para}`);
  }
}

// Made-up prior year, only for topics that changed.
const prior = JSON.parse(fs.readFileSync(path.join(ROOT, "db", "seed", "demo-2026.json"), "utf8"));
for (const r of prior.rows) {
  const year = yearOf(r.document);
  const base = PLANS.find((p) => p.id === r.plan_id);
  const exists = db.prepare("SELECT 1 FROM plans WHERE id = ? AND year = ?").get(r.plan_id, year);
  if (!exists) addPlan.run(base.id, year, base.name, +base.has.includes("medicare"), +base.has.includes("medicaid"),
    base.kind.en, base.kind.es, base.phone || null);
  const sid = `${r.plan_id}:${year}:${r.topic_id}`;
  addSource.run(sid, "plan_document", r.plan_id, year, r.document, r.page, r.section, r.title, r.text, null);
  addBenefit.run(r.plan_id, year, r.topic_id, r.answer_en, r.answer_es, r.pay_en, r.pay_es, sid);
}

// Real plans built from CMS files by ingest/cms-county.mjs.
const realDir = path.join(ROOT, "data", "real");
const realFiles = fs.existsSync(realDir) ? fs.readdirSync(realDir).filter((f) => f.endsWith(".json")) : [];
const addRealPlan = ins(`INSERT OR IGNORE INTO plans (id, year, name, medicare, medicaid, kind_en, kind_es, phone, state, county, demo)
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`);
const cmsSource = (planId, topic, a) => {
  const c = a.cite;
  const sid = `${planId}:${c.year}:${topic}`;
  addSource.run(sid, "cms_file", planId, c.year, c.doc, null, c.file, c.section,
    c.fields.map(([k, title, v]) => `${title} [${k}]: ${v}`).join("\n"), c.url);
  return sid;
};
for (const f of realFiles) {
  const { meta, plans, changes } = JSON.parse(fs.readFileSync(path.join(realDir, f), "utf8"));
  for (const p of plans) {
    addRealPlan.run(p.id, p.year, p.name, 1, +p.has.includes("medicaid"), p.kind.en, p.kind.es, p.phone || null, meta.state, meta.county);
    for (const [topic, a] of Object.entries(p.answers)) {
      addBenefit.run(p.id, p.year, topic, a.a.en, a.a.es, a.pay.en, a.pay.es, cmsSource(p.id, topic, a));
    }
  }
  // The year before, only for what changed, so the benefit_changes view finds it.
  for (const c of changes) {
    const p = plans.find((x) => x.id === c.plan_id);
    const y = c.before.cite.year;
    addRealPlan.run(p.id, y, p.name, 1, +p.has.includes("medicaid"), p.kind.en, p.kind.es, p.phone || null, meta.state, meta.county);
    addBenefit.run(p.id, y, c.topic, c.before.a.en, c.before.a.es, c.before.pay.en, c.before.pay.es, cmsSource(p.id, c.topic, c.before));
  }
}

for (const a of AREAS) {
  addArea.run(a.id, a.label.en, a.label.es, a.detailed ? 1 : 0);
  (a.services || []).forEach((s, i) => addService.run(a.id, s.label.en, s.label.es, s.topic, i));
}
NEEDS.forEach((n, i) => addService.run(null, n.label.en, n.label.es, n.topic, i));

const pw = {};
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "data", "programs.js"), "utf8"), { window: pw });
const addProgram = ins("INSERT INTO programs (id, show, data) VALUES (?, ?, ?)");
for (const p of pw.PROGRAMS) addProgram.run(p.id, p.show, JSON.stringify(p));

const gl = JSON.parse(fs.readFileSync(path.join(ROOT, "db", "seed", "glossary.json"), "utf8"));
for (const t of gl.terms) {
  const aliases = [t.id, t.term_en, t.term_es, ...t.aliases].map(norm).filter(Boolean);
  addTerm.run(t.id, t.term_en, t.term_es, t.def_en, t.def_es, [...new Set(aliases)].join("|"));
}
db.exec("COMMIT");

const n = (t) => db.prepare(`SELECT count(*) c FROM ${t}`).get().c;
console.log(`Built ${path.relative(process.cwd(), out)}: ${n("plans")} plan-years, ${n("topics")} topics, ` +
  `${n("benefits")} benefits, ${n("sources")} sources, ${n("terms")} terms, ${n("programs")} programs, ${n("benefit_changes")} changes`);
db.close();
