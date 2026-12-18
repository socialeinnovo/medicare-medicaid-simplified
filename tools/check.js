/* Smoke test. Run with: node tools/check.js
   Checks that the sample data is consistent, that step 2 offers the right
   plans for each answer to step 1, that every body area leads to a real
   answer, and that typed questions in English and Spanish land on the right
   topic. No dependencies. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
function stub() {
  return { appendChild() {}, addEventListener() {}, setAttribute() {}, getAttribute() { return ""; },
           querySelector() { return null; }, scrollIntoView() {}, focus() {}, remove() {},
           textContent: "", value: "", hidden: false };
}
const win = {};
const doc = {
  documentElement: {}, title: "",
  getElementById: () => stub(), querySelector: () => stub(), querySelectorAll: () => [],
  createElement: () => stub()
};
const ctx = vm.createContext({ window: win, document: doc });
win.localStorage = { getItem: () => null, setItem() {} };
win.matchMedia = () => ({ matches: false });
vm.runInContext(fs.readFileSync(path.join(root, "data/plans.js"), "utf8"), ctx);
vm.runInContext(fs.readFileSync(path.join(root, "data/programs.js"), "utf8"), ctx);
vm.runInContext(fs.readFileSync(path.join(root, "data/how-it-works.js"), "utf8"), ctx);
vm.runInContext(fs.readFileSync(path.join(root, "body.js"), "utf8"), ctx);
vm.runInContext(fs.readFileSync(path.join(root, "app.js"), "utf8"), ctx);

const { TOPICS, PLANS, AREAS, NEEDS, MMS } = win;
let failed = 0;
const fail = (m) => { failed++; console.log("FAIL  " + m); };

// 1. every topic has both languages
for (const t of TOPICS) for (const l of ["en", "es"]) if (!t.q[l]) fail(`${t.id}: question ${l} empty`);

// 2. every plan answers every topic, in both languages, and cites a real paragraph
for (const plan of PLANS) {
  for (const t of TOPICS) {
    const ans = plan.answers[t.id];
    if (!ans) { fail(`${plan.id}: no answer for ${t.id}`); continue; }
    const page = plan.pages.find((p) => p.page === ans.cite.page);
    if (!page) { fail(`${plan.id}/${t.id}: page ${ans.cite.page} missing`); continue; }
    if (!page.paras.find((p) => p.id === ans.cite.para)) fail(`${plan.id}/${t.id}: paragraph ${ans.cite.para} missing`);
    for (const f of ["a", "pay"]) for (const l of ["en", "es"]) if (!ans[f][l]) fail(`${plan.id}/${t.id}: ${f}.${l} empty`);
  }
}

// 3. step 2 offers the right plans for each answer to step 1
const offered = (has) => MMS.plansFor(has).map((p) => p.id).sort().join(",");
const expectOffer = [
  [["medicare"], "advantage"],
  [["medicaid"], "medicaid"],
  [["medicare", "medicaid"], "advantage,dual,medicaid"]
];
for (const [has, want] of expectOffer) {
  if (offered(has) !== want) fail(`plans for ${has.join("+")}: ${offered(has)}, expected ${want}`);
}
const expectDefault = [[["medicare"], "advantage"], [["medicaid"], "medicaid"], [["medicare", "medicaid"], "dual"]];
for (const [has, want] of expectDefault) {
  const got = MMS.defaultPlans(has).join(",");
  if (got !== want) fail(`default plan for ${has.join("+")}: ${got}, expected ${want}`);
}

// 4. every body area and every need points at a real topic, in both languages
const topicIds = new Set(TOPICS.map((t) => t.id));
for (const a of AREAS) {
  for (const l of ["en", "es"]) if (!a.label[l]) fail(`area ${a.id}: label ${l} empty`);
  if (!a.services.length) fail(`area ${a.id}: no services`);
  for (const s of a.services) {
    if (!topicIds.has(s.topic)) fail(`area ${a.id}: unknown topic ${s.topic}`);
    for (const l of ["en", "es"]) if (!s.label[l]) fail(`area ${a.id}: service label ${l} empty`);
  }
}
for (const n of NEEDS) {
  if (!topicIds.has(n.topic)) fail(`need: unknown topic ${n.topic}`);
  for (const l of ["en", "es"]) if (!n.label[l]) fail(`need ${n.topic}: label ${l} empty`);
}

// 4b. every extra-help program is complete in both languages
const SHOWS = ["medicare", "medicareOnly", "medicaid", "medicarePlan", "all"];
for (const p of win.PROGRAMS) {
  if (!SHOWS.includes(p.show)) fail(`program ${p.id}: unknown show "${p.show}"`);
  for (const l of ["en", "es"]) {
    for (const k of ["name", "what", "who", "how"]) if (!p[k] || !p[k][l]) fail(`program ${p.id}: ${k}.${l} empty`);
    if (!p.ask || !p.ask[l] || !p.ask[l].length) fail(`program ${p.id}: ask.${l} empty`);
    if (p.ask && p.ask.en && p.ask[l] && p.ask[l].length !== p.ask.en.length) fail(`program ${p.id}: ask.${l} count differs`);
  }
  if (!p.call || (!p.call.plan && !p.call.phone)) fail(`program ${p.id}: no one to call`);
}

// 4c. the explainer has the same shape in both languages
{
  const h = win.HOW_IT_WORKS, shape = (x) => JSON.stringify(x.sections.map((s) => [!!s.title, (s.body || []).length,
    (s.options || []).map((o) => o.points.length), (s.after || []).length]));
  if (!h || !h.en || !h.es) fail("how-it-works: missing a language");
  else if (shape(h.en) !== shape(h.es)) fail("how-it-works: English and Spanish differ in shape");
}

// 4d. with the real CMS plans loaded, step 2 offers them, and every answer has a source
{
  const realFile = path.join(root, "data/real/fl-miami-dade-2027.js");
  if (fs.existsSync(realFile)) {
    const w2 = {};
    const c2 = vm.createContext({ window: w2, document: doc });
    w2.localStorage = win.localStorage; w2.matchMedia = win.matchMedia;
    for (const f of ["data/plans.js", "data/real/fl-miami-dade-2027.js", "data/programs.js", "data/how-it-works.js", "body.js", "app.js"])
      vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), c2);
    const real = w2.REAL.plans;
    const med = w2.MMS.plansFor(["medicare"]);
    if (!med.length || med.some((p) => p.has.includes("medicaid"))) fail("real: Medicare-only list includes plans that need Medicaid");
    if (w2.MMS.plansFor(["medicare", "medicaid"]).length !== real.length + 1) fail("real: both should list every real plan plus the Medicaid sample");
    if (w2.MMS.defaultPlans(["medicare"]).length) fail("real: no plan should be pre-checked");
    for (const p of real) for (const [tid, a] of Object.entries(p.answers)) {
      if (!a.a.en || !a.a.es || !a.pay.en || !a.pay.es) fail(`real ${p.id} ${tid}: empty text`);
      if (!a.cite || !a.cite.fields.length) fail(`real ${p.id} ${tid}: no CMS fields cited`);
      if (/undefined|null|NaN/.test(a.a.en + a.a.es + a.pay.en + a.pay.es)) fail(`real ${p.id} ${tid}: bad value in text`);
    }
  }
}

// 5. typed questions land on the expected topic
const cases = [
  ["does my plan cover dentures?", "dental"],
  ["how much is it to see my doctor", "doctor"],
  ["Do I need a referral?", "referral"],
  ["what happens at the emergency room", "er"],
  ["new glasses", "vision"],
  ["are hearing aids covered", "hearing"],
  ["can someone drive me, I need a ride", "rides"],
  ["over the counter vitamins", "otc"],
  ["cost of my prescriptions", "drugs"],
  ["what is not covered", "notcovered"],
  ["is a nursing home covered", "notcovered"],
  ["what number do I call", "call"],
  ["what do I have", "have"],
  ["¿Mi plan cubre al dentista?", "dental"],
  ["cuánto cuestan mis medicamentos", "drugs"],
  ["necesito lentes nuevos", "vision"],
  ["¿me pueden dar transporte a la cita?", "rides"],
  ["¿qué no cubre el plan?", "notcovered"],
  ["a qué teléfono llamo", "call"],
  ["audífonos", "hearing"],
  ["I need cataract surgery, is that covered?", "cataract"],
  ["cataract surgery", "cataract"],
  ["necesito cirugía de cataratas", "cataract"],
  ["do you cover glaucoma", "glaucoma"],
  ["tengo glaucoma", "glaucoma"],
  ["does it cover acupuncture", null],
  ["cubre la quiropráctica", null]
];
for (const [q, want] of cases) {
  const got = MMS.match(q);
  if (got !== want) fail(`"${q}" -> ${got}, expected ${want}`);
}

console.log(failed
  ? `${failed} check(s) failed`
  : `All checks passed (${PLANS.length} plans, ${TOPICS.length} topics, ${AREAS.length} body areas, ${cases.length} questions)`);
process.exit(failed ? 1 : 0);
