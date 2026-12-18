// The questions the portal can ask the database. The MCP server, the evals
// and (later) the web page all go through these functions, so the body map,
// the buttons and the chat give the same answer with the same citation.
import { norm } from "../lib/db.mjs";

const pick = (lang) => (lang === "es" ? "es" : "en");

function citation(db, sourceId) {
  const s = db.prepare("SELECT * FROM sources WHERE id = ?").get(sourceId);
  if (!s) return null;
  return { source_id: s.id, document: s.document, year: s.year, page: s.page, section: s.section,
           title: s.title, quote: s.text, url: s.url };
}

function latestYear(db) {
  return db.prepare("SELECT max(year) y FROM plans").get().y;
}

/* Keyword match, same rule as app.js: longer keyword phrases count for more.
   Returns { topic_id, score } or null. */
export function matchTopic(db, question) {
  const q = " " + norm(question) + " ";
  let best = null;
  for (const row of db.prepare("SELECT topic_id, keyword FROM topic_keywords").all()) {
    if (q.includes(" " + row.keyword + " ")) {
      const add = row.keyword.split(" ").length * 2;
      best ??= {};
      best[row.topic_id] = (best[row.topic_id] || 0) + add;
    }
  }
  if (!best) return null;
  const [topic_id, score] = Object.entries(best).sort((a, b) => b[1] - a[1])[0];
  return { topic_id, score };
}

export function listPlans(db, { medicare, medicaid, year, lang, state, county, demo, query } = {}) {
  const l = pick(lang);
  year ??= latestYear(db);
  const qn = query ? norm(query) : null;
  // A plan fits when every program it needs is one the person has.
  return db.prepare("SELECT * FROM plans WHERE year = ? ORDER BY name").all(year)
    .filter((p) => (demo === undefined || !!p.demo === demo) && (!state || p.state === state) &&
      (!county || p.county === county) && (!qn || norm(p.name + " " + p.id).includes(qn)))
    .filter((p) => (medicare === undefined && medicaid === undefined) ||
      ((!p.medicare || medicare) && (!p.medicaid || medicaid)))
    .map((p) => ({ plan_id: p.id, year: p.year, name: p.name, needs_medicare: !!p.medicare,
                   needs_medicaid: !!p.medicaid, kind: p[`kind_${l}`], phone: p.phone, demo: !!p.demo,
                   state: p.state, county: p.county }));
}

export function listTopics(db, { lang } = {}) {
  const l = pick(lang);
  return db.prepare(`SELECT id, q_${l} AS question FROM topics ORDER BY rowid`).all()
    .map((t) => ({ topic_id: t.id, question: t.question }));
}

export function findCoverage(db, { question, topic_id, plan_ids, year, lang } = {}) {
  const l = pick(lang);
  year ??= latestYear(db);
  let matched = null;
  if (!topic_id && question) {
    matched = matchTopic(db, question);
    topic_id = matched && matched.topic_id;
  }
  if (!topic_id) {
    return { answered: false, reason: "The plan documents in the database do not answer this question. Do not guess. Suggest calling the plan's Member Services or a free SHIP counselor." };
  }
  const topic = db.prepare("SELECT * FROM topics WHERE id = ?").get(topic_id);
  if (!topic) return { answered: false, reason: `Unknown topic "${topic_id}".` };
  let plans = db.prepare("SELECT id, name FROM plans WHERE year = ?").all(year);
  if (plan_ids && plan_ids.length) plans = plans.filter((p) => plan_ids.includes(p.id));
  const answers = plans.map((p) => {
    const b = db.prepare("SELECT * FROM benefits WHERE plan_id = ? AND year = ? AND topic_id = ?").get(p.id, year, topic_id);
    if (!b) return { plan_id: p.id, plan_name: p.name, answered: false };
    return { plan_id: p.id, plan_name: p.name, answered: true, answer: b[`answer_${l}`],
             you_pay: b[`pay_${l}`], citation: citation(db, b.source_id) };
  });
  return { answered: answers.some((a) => a.answered), topic_id, topic_question: topic[`q_${l}`],
           matched_by: matched ? "keywords" : "topic_id", year, answers };
}

export function servicesForArea(db, { area_id, lang } = {}) {
  const l = pick(lang);
  if (!area_id) {
    return {
      areas: db.prepare(`SELECT id, label_${l} AS label, detailed FROM areas ORDER BY rowid`).all()
        .map((a) => ({ area_id: a.id, label: a.label, has_own_list: !!a.detailed })),
      needs_without_body_part: db.prepare(`SELECT label_${l} AS label, topic_id FROM services WHERE area_id IS NULL ORDER BY position`).all()
        .map((r) => ({ ...r })),
    };
  }
  const area = db.prepare(`SELECT id, label_${l} AS label FROM areas WHERE id = ?`).get(area_id);
  if (!area) return { error: `Unknown body area "${area_id}".` };
  return { area_id: area.id, label: area.label,
           services: db.prepare(`SELECT label_${l} AS label, topic_id FROM services WHERE area_id = ? ORDER BY position`).all(area_id)
             .map((r) => ({ ...r })) };
}

export function planChanges(db, { plan_id, to_year, lang } = {}) {
  const l = pick(lang);
  to_year ??= latestYear(db);
  const rows = db.prepare(`SELECT c.*, t.q_${l} AS question, p.name AS plan_name
                           FROM benefit_changes c JOIN topics t ON t.id = c.topic_id
                           JOIN plans p ON p.id = c.plan_id AND p.year = c.to_year
                           WHERE c.to_year = ? ${plan_id ? "AND c.plan_id = ?" : ""}
                           ORDER BY c.plan_id, c.topic_id`).all(...(plan_id ? [to_year, plan_id] : [to_year]));
  return {
    to_year, from_year: to_year - 1,
    changes: rows.map((r) => ({
      plan_id: r.plan_id, plan_name: r.plan_name, topic_id: r.topic_id, question: r.question,
      before: { you_pay: r[`old_pay_${l}`], answer: r[`old_answer_${l}`], citation: citation(db, r.old_source_id) },
      after: { you_pay: r[`new_pay_${l}`], answer: r[`new_answer_${l}`], citation: citation(db, r.new_source_id) },
    })),
  };
}

export function explainTerm(db, { term, lang } = {}) {
  const l = pick(lang);
  const q = " " + norm(term || "") + " ";
  const hits = [];
  for (const t of db.prepare("SELECT * FROM terms").all()) {
    const best = t.aliases.split("|").filter((a) => a && q.includes(" " + a + " "))
      .sort((a, b) => b.length - a.length)[0];
    if (best) hits.push({ t, len: best.length });
  }
  hits.sort((a, b) => b.len - a.len);
  if (!hits.length) return { found: false, reason: "No glossary entry for this term." };
  return { found: true, terms: hits.map(({ t }) => ({ term_id: t.id, term: t[`term_${l}`], definition: t[`def_${l}`],
                                                      source: "Medicare and Medicaid, Simplified glossary (draft)" })) };
}

export function searchSources(db, { query, plan_id, limit = 5 } = {}) {
  const words = norm(query || "").split(" ").filter((w) => w.length > 2);
  if (!words.length) return { results: [] };
  const rows = db.prepare(`SELECT id FROM sources ${plan_id ? "WHERE plan_id = ?" : ""}`).all(...(plan_id ? [plan_id] : []));
  const scored = rows.map((r) => {
    const s = db.prepare("SELECT text, title FROM sources WHERE id = ?").get(r.id);
    const hay = " " + norm(s.title + " " + s.text) + " ";
    return { id: r.id, score: words.filter((w) => hay.includes(" " + w)).length };
  }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
  return { results: scored.map((r) => ({ score: r.score, ...citation(db, r.id) })) };
}

/* Programs that need their own sign-up or qualification, filtered to what
   the person has. plan_ids narrows plan-only extras to Medicare plans. */
export function extraHelp(db, { medicare = false, medicaid = false, plan_ids, lang } = {}) {
  const l = pick(lang);
  const plans = plan_ids && plan_ids.length
    ? db.prepare("SELECT DISTINCT id, name, medicare, phone FROM plans").all().filter((p) => plan_ids.includes(p.id))
    : [];
  const fits = (show) => ({
    medicare, medicaid, all: true,
    medicareOnly: medicare && !medicaid,
    medicarePlan: plans.length ? plans.some((p) => p.medicare) : medicare,
  })[show];
  return {
    note: "Real programs, Florida details. Check numbers each year.",
    programs: db.prepare("SELECT data FROM programs ORDER BY rowid").all().map((r) => JSON.parse(r.data))
      .filter((p) => fits(p.show))
      .map((p) => ({
        program_id: p.id, name: p.name[l], what: p.what[l], who_may_qualify: p.who[l],
        may_already_have: p.auto && p.autoWhen === "medicaid" && medicaid ? p.auto[l] : null,
        how_to_sign_up: p.how[l],
        call: p.call.plan ? plans.map((x) => ({ name: x.name, phone: x.phone })) .concat(plans.length ? [] : [{ name: p.call.name[l] }])
                          : [{ name: p.call.name[l], phone: p.call.phone, tty: p.call.tty || null, url: p.call.url || null }],
        questions_to_ask: p.ask[l],
      })),
  };
}
