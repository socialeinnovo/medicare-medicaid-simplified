// Builds the real Medicare Advantage plans for one county from CMS files.
//
//   node ingest/cms-county.mjs --state FL --county Miami-Dade \
//     --year 2027 --pbp pbp-benefits-2027.zip --landscape cy2027-landscape.zip \
//     [--prev-year 2026 --prev-pbp pbp-benefits-2026.zip --prev-landscape cy2026-landscape.zip]
//
// Where the files come from (see ingest/SOURCES.md):
//   PBP benefits:  https://www.cms.gov/files/zip/pbp-benefits-<year>.zip
//   Landscape:     https://www.cms.gov/medicare/prescription-drug-coverage/prescriptiondrugcovgenin
//
// Writes data/real/<state>-<county>-<year>.js (window.REAL_PLANS, used by the
// web page) and .json (used by db/build.mjs). Every answer keeps the CMS file
// and the exact fields and values it was built from, so the page can show
// its source the same way it shows a page of a plan document.
//
// Only individual Medicare Advantage plans (HMO, HMO-POS, PPO, and their
// special needs versions) sold in the county are included. Employer group
// plans, PACE, cost plans and stand-alone drug plans are left out for now.
import fs from "node:fs";
import path from "node:path";
import AdmZip from "adm-zip";
import { ROOT } from "../lib/db.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) =>
  a.startsWith("--") ? [...acc, [a.slice(2), all[i + 1]]] : acc, []));
for (const k of ["state", "county", "year", "pbp", "landscape"]) {
  if (!args[k]) { console.error(`Missing --${k}. See the comment at the top of this file.`); process.exit(1); }
}

/* ---------- reading the CMS files ---------- */

function readZipText(zip, nameRe) {
  const e = zip.getEntries().find((x) => nameRe.test(path.basename(x.entryName)));
  if (!e) throw new Error(`No file matching ${nameRe} in the zip`);
  return e.getData().toString("latin1");
}
function parseTsv(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.length);
  const head = lines[0].split("\t").map((h) => h.trim().toLowerCase());
  return lines.slice(1).map((l) => {
    const v = l.split("\t"); const o = {};
    head.forEach((h, i) => { if (!(h in o)) o[h] = (v[i] || "").trim(); });
    return o;
  });
}
function parseCsv(text) {
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n") { row.push(cur.replace(/\r$/, "")); rows.push(row); row = []; cur = ""; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const head = rows[0].map((h) => h.replace(/^\uFEFF|^ï»¿/, "").trim());
  return rows.slice(1).filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || "").trim()])));
}
const byBid = (rows) => Object.fromEntries(rows.map((r) => [r.bid_id || `${r.pbp_a_hnumber}_${r.pbp_a_plan_identifier}_${r.segment_id}`, r]));

function loadYear(year, pbpZip, landZip) {
  const pbp = new AdmZip(pbpZip);
  const land = new AdmZip(landZip);
  const landscape = parseCsv(readZipText(land, /Landscape_\d+\.csv$/i))
    .filter((r) => r["State Territory Abbreviation"] === args.state && r["County Name"] === args.county)
    // Column names drift between years (2026 spells it "ContractPlanSegmentID").
    .map((r) => ({ ...r, "Contract Plan Segment ID": r["Contract Plan Segment ID"] || r.ContractPlanSegmentID ||
                   `${r["Contract ID"]}_${r["Plan ID"]}_${r["Segment ID"]}` }));
  const file = (name) => byBid(parseTsv(readZipText(pbp, new RegExp(`^${name}\\.txt$`, "i"))));
  const tiers = {};
  for (const r of parseTsv(readZipText(pbp, /^pbp_mrx_tier\.txt$/i))) {
    const id = r.bid_id || `${r.pbp_a_hnumber}_${r.pbp_a_plan_identifier}_${r.segment_id}`;
    (tiers[id] ||= []).push(r);
  }
  return {
    year: Number(year), landscape, tiers,
    A: file("pbp_Section_A"), D: file("pbp_Section_D"), b4: file("pbp_b4_emerg_urgent"),
    b7: file("pbp_b7_health_prof"), b9: file("pbp_b9_outpat_hosp"), b10: file("pbp_b10_amb_trans"),
    b13: file("pbp_b13_other_services"), b16: file("pbp_b16_dental"), b17: file("pbp_b17_eye_exams_wear"),
    b18: file("pbp_b18_hearing_exams_aids"),
  };
}

/* ---------- formatting ---------- */

const num = (v) => (v === undefined || v === "" ? null : Number(String(v).replace(/[$,()\s]/g, "")));
const usd = (n) => "$" + (Number.isInteger(n) ? n.toLocaleString("en-US") : n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
function range(min, max, unit) {
  const a = num(min), b = num(max ?? min);
  if (a === null && b === null) return null;
  const f = unit === "%" ? (n) => `${n}%` : usd;
  return a === b || b === null ? f(a ?? b) : `${f(a)}–${f(b)}`;
}
// What you pay for one service: a copay, a coinsurance, or both.
function cost(r, p, { copayMin, copayMax, coinsMin, coinsMax } = {}) {
  const parts = [];
  if (r[`${p}_copay_yn`] === "1") parts.push(range(r[copayMin || `${p}_copay_amt_mc_min`], r[copayMax || `${p}_copay_amt_mc_max`]));
  if (r[`${p}_coins_yn`] === "1") parts.push(range(r[coinsMin || `${p}_coins_pct_mc_min`], r[coinsMax || `${p}_coins_pct_mc_max`], "%"));
  const s = parts.filter(Boolean);
  if (!s.length) return r[`${p}_copay_yn`] === "2" && r[`${p}_coins_yn`] === "2" ? "$0" : null;
  return s.join(" or ");
}
const PER = { en: { 1: "every 3 years", 2: "every 2 years", 3: "a year", 4: "every 6 months", 5: "every 3 months", 7: "a month" },
              es: { 1: "cada 3 años", 2: "cada 2 años", 3: "al año", 4: "cada 6 meses", 5: "cada 3 meses", 7: "al mes" } };
const per = (code, l) => PER[l][code] || (l === "en" ? "per period" : "por periodo");
const ofc = (x, l) => (x && /%$/.test(x) ? x + (l === "en" ? " of the cost" : " del costo") : x);
const es = (s) => s && s.replace(/ or /g, " o ").replace(/–/g, " a ");
const CONDITIONS = {
  CardiovascularDisorders: { en: "heart and blood vessel disorders", es: "trastornos del corazón y los vasos sanguíneos" },
  ChronicHeartFailure: { en: "chronic heart failure", es: "insuficiencia cardíaca crónica" },
  DiabetesMellitus: { en: "diabetes", es: "diabetes" },
  ChronicLungDisorders: { en: "chronic lung disease", es: "enfermedad pulmonar crónica" },
  ChronicMentalHealth: { en: "serious mental health conditions", es: "condiciones graves de salud mental" },
  ChronicKidneyDisease: { en: "chronic kidney disease", es: "enfermedad renal crónica" },
};
const conditions = (raw, l) => (raw || "").split(",").map((c) => CONDITIONS[c.trim()] ? CONDITIONS[c.trim()][l] : null).filter(Boolean).join(", ");
// D-SNP cost sharing is filed as if Medicaid did not exist; for people with
// full Medicaid or QMB, Medicaid usually pays it.
const DUAL_NOTE = { en: " If you have full Medicaid or QMB, Medicaid usually pays this for you.", es: " Si tiene Medicaid completo o QMB, por lo general Medicaid lo paga por usted." };
const phone = (p) => (p || "").replace(/^\((\d{3})\)\s*(\d{3})-(\d{4})$/, "1-$1-$2-$3");

/* ---------- one answer per topic ---------- */

const PBP_URL = (y) => `https://www.cms.gov/files/zip/pbp-benefits-${y}.zip`;
const LAND_URL = "https://www.cms.gov/medicare/prescription-drug-coverage/prescriptiondrugcovgenin";

function cite(y, file, section, rec, fields) {
  return {
    kind: "cms", year: y, file, section,
    doc: file === "landscape" ? `CMS Landscape file ${y}` : `CMS Plan Benefit Package ${y}`,
    url: file === "landscape" ? LAND_URL : PBP_URL(y),
    fields: (() => {
      const f = fields.filter(([k]) => rec && rec[k] !== undefined && rec[k] !== "").map(([k, title]) => [k, title, rec[k]]);
      return f.length ? f : [["(none)", "This plan filed no fields for this benefit in this file", "—"]];
    })(),
  };
}
const tidy = (x) => x.replace(/\s{2,}/g, " ").trim();
const ans = (en, es_, payEn, payEs, c) => ({ a: { en: tidy(en), es: tidy(es_) }, pay: { en: payEn, es: payEs }, cite: c });

function buildPlan(Y, L) {
  const bid = L["Contract Plan Segment ID"], y = Y.year;
  const A = Y.A[bid] || {}, D = Y.D[bid] || {};
  const b4 = Y.b4[bid] || {}, b7 = Y.b7[bid] || {}, b9 = Y.b9[bid] || {}, b10 = Y.b10[bid] || {};
  const b13 = Y.b13[bid] || {}, b16 = Y.b16[bid] || {}, b17 = Y.b17[bid] || {}, b18 = Y.b18[bid] || {};
  const snp = L["SNP Type"];
  const dual = snp === "Dual-Eligible";
  const name = L["Plan Name"], org = L["Organization Marketing Name"].replace(/\.$/, "");
  const premiumRaw = num(L["Monthly Consolidated Premium (Part C + D)"]);
  const premium = Number.isFinite(premiumRaw) ? premiumRaw : (num(L["Part C Premium"]) || 0);
  const giveback = D.pbp_d_mco_pay_reduct_yn === "1" ? num(D.pbp_d_mco_pay_reduct_amt) : null;
  const moop = num(L["In-Network Maximum Out-of-Pocket (MOOP) Amount"]);
  const partD = L["Part D Coverage Indicator"] === "Yes";
  const stars = L["Overall Star Rating"];
  const memberPhone = phone(A.pbp_a_curmbr_phone) || phone(A.pbp_a_pd_curmbr_phone);
  const tty = phone(A.pbp_a_ttytdd_curmbr_phone) || phone(A.pbp_a_pd_ttytdd_curmbr_phone) || "711";
  const answers = {};

  // have
  {
    const kindEn = dual ? "a plan for people with both Medicare and Medicaid" : snp === "Chronic or Disabling Condition" ? "a plan for people with certain long-term conditions" : snp === "Institutional" ? "a plan for people who live in a nursing home or need that level of care" : "a Medicare Advantage plan";
    const kindEs = dual ? "un plan para personas con Medicare y Medicaid" : snp === "Chronic or Disabling Condition" ? "un plan para personas con ciertas condiciones de largo plazo" : snp === "Institutional" ? "un plan para personas que viven en un asilo o necesitan ese nivel de cuidado" : "un plan Medicare Advantage";
    const st = stars && /^\d/.test(stars) ? stars : null;
    answers.have = ans(
      `${name} is ${kindEn} from ${org}. It covers your hospital care (Part A) and medical care (Part B)${partD ? ", and your prescriptions (Part D)" : ""}. The most you pay in a year for covered care in the network is ${moop !== null ? usd(moop) : "set by the plan"}.${st ? ` Medicare rates it ${st} out of 5 stars.` : ""} ${giveback ? ` This plan lowers your Part B premium by ${usd(giveback)} a month.` : ""} You still pay your Part B premium unless Medicaid or the plan pays it.`,
      `${name} es ${kindEs} de ${org}. Cubre su atención en el hospital (Parte A) y sus servicios médicos (Parte B)${partD ? ", y sus recetas (Parte D)" : ""}. Lo máximo que paga en un año por atención cubierta en la red es ${moop !== null ? usd(moop) : "lo que fije el plan"}.${st ? ` Medicare le da ${st} de 5 estrellas.` : ""} ${giveback ? ` Este plan baja su prima de la Parte B en ${usd(giveback)} al mes.` : ""} Usted sigue pagando su prima de la Parte B, a menos que Medicaid o el plan la pague.`,
      `${usd(premium)} a month for the plan`, `${usd(premium)} al mes por el plan`,
      cite(y, "landscape", "Plan list for " + args.county + " County", { ...L, "Part B premium reduction (PBP Section D)": giveback ? usd(giveback) : "" }, [
        ["Plan Name", "Plan name"], ["Plan Type", "Plan type"], ["SNP Type", "Special needs plan type"],
        ["Monthly Consolidated Premium (Part C + D)", "Monthly premium (Part C + D)"],
        ["In-Network Maximum Out-of-Pocket (MOOP) Amount", "In-network maximum out-of-pocket"],
        ["Part D Coverage Indicator", "Includes Part D drug coverage"], ["Overall Star Rating", "Overall star rating"],
        ...(giveback ? [["Part B premium reduction (PBP Section D)", "Part B premium reduction"]] : [])].map((x) => x)));
  }

  // doctor
  {
    const pcp = cost(b7, "pbp_b7a"), spec = cost(b7, "pbp_b7d");
    if (pcp || spec) answers.doctor = ans(
      `Visits to your primary care doctor cost ${ofc(pcp, "en") || "what the plan sets"}. Visits to a specialist cost ${ofc(spec, "en") || "what the plan sets"}.`,
      `Las visitas a su médico de cabecera cuestan ${ofc(es(pcp), "es") || "lo que fije el plan"}. Las visitas a un especialista cuestan ${ofc(es(spec), "es") || "lo que fije el plan"}.`,
      `${pcp} regular doctor, ${spec} specialist`, `${es(pcp)} médico de cabecera, ${es(spec)} especialista`,
      cite(y, "pbp_b7_health_prof", "B-7a Primary care, B-7d Physician specialist", b7, [
        ["pbp_b7a_copay_yn", "7a: Is there a copayment? (2 = No)"], ["pbp_b7a_coins_yn", "7a: Is there a coinsurance? (2 = No)"],
        ["pbp_b7a_copay_amt_mc_min", "7a: Minimum copayment"], ["pbp_b7a_copay_amt_mc_max", "7a: Maximum copayment"],
        ["pbp_b7a_coins_pct_mc_min", "7a: Minimum coinsurance %"], ["pbp_b7a_coins_pct_mc_max", "7a: Maximum coinsurance %"],
        ["pbp_b7d_copay_yn", "7d: Is there a copayment? (2 = No)"], ["pbp_b7d_coins_yn", "7d: Is there a coinsurance? (2 = No)"],
        ["pbp_b7d_copay_amt_mc_min", "7d: Minimum copayment"], ["pbp_b7d_copay_amt_mc_max", "7d: Maximum copayment"],
        ["pbp_b7d_coins_pct_mc_min", "7d: Minimum coinsurance %"], ["pbp_b7d_coins_pct_mc_max", "7d: Maximum coinsurance %"]]));
  }

  // referral
  if (b7.pbp_b7d_refer_yn) {
    const yes = b7.pbp_b7d_refer_yn === "1";
    answers.referral = ans(
      yes ? "Yes. You need a referral from your primary care doctor before you see a specialist." : "No. You can see a specialist in the plan's network without a referral.",
      yes ? "Sí. Necesita una referencia de su médico de cabecera antes de ver a un especialista." : "No. Puede ver a un especialista de la red del plan sin referencia.",
      yes ? "Referral required" : "No referral needed", yes ? "Se necesita referencia" : "No se necesita referencia",
      cite(y, "pbp_b7_health_prof", "B-7d Physician specialist", b7, [["pbp_b7d_refer_yn", "7d: Referral required? (1 = Yes, 2 = No)"], ["pbp_b7d_auth_yn", "7d: Authorization required? (1 = Yes, 2 = No)"]]));
  }

  // er
  {
    const er = cost(b4, "pbp_b4a");
    if (er) {
      const waived = b4.pbp_b4a_copay_wavdia_yn === "1" || b4.pbp_b4a_coins_wavdia_yn === "1";
      answers.er = ans(
        `An emergency room visit costs ${ofc(er, "en")}.${waived ? " You don't pay it if you are admitted to the hospital." : ""} You are covered at any emergency room in the U.S.`,
        `Una visita a la sala de emergencias cuesta ${ofc(es(er), "es")}.${waived ? " No lo paga si lo ingresan en el hospital." : ""} Tiene cobertura en cualquier sala de emergencias de EE. UU.`,
        `${er} per visit${waived ? ", $0 if admitted" : ""}`, `${es(er)} por visita${waived ? ", $0 si lo ingresan" : ""}`,
        cite(y, "pbp_b4_emerg_urgent", "B-4a Emergency care", b4, [
          ["pbp_b4a_copay_yn", "Is there a copayment? (2 = No)"], ["pbp_b4a_coins_yn", "Is there a coinsurance? (2 = No)"],
          ["pbp_b4a_copay_amt_mc_min", "Minimum copayment"], ["pbp_b4a_copay_amt_mc_max", "Maximum copayment"],
          ["pbp_b4a_coins_pct_mc_min", "Minimum coinsurance %"], ["pbp_b4a_coins_pct_mc_max", "Maximum coinsurance %"],
          ["pbp_b4a_copay_wavdia_yn", "Copay waived if admitted? (1 = Yes)"]]));
    }
  }

  // dental
  {
    const prev = !!(b16.pbp_b16b_bendesc_oe_amo || b16.pbp_b16b_bendesc_pc_amo);
    const comp = Object.keys(b16).some((k) => /^pbp_b16c_bendesc_\w+_amo$/.test(k) && b16[k]);
    const pvMax = b16.pbp_b16b_maxplan_pv_yn === "1" ? num(b16.pbp_b16b_maxplan_pv_amt) : null;
    const cmpShared = b16.pbp_b16c_maxplan_cmp_type === "1";
    const cmpMax = b16.pbp_b16c_maxplan_cmp_yn === "1" && !cmpShared ? num(b16.pbp_b16c_maxplan_cmp_amt) : null;
    const pc = range(b16.pbp_b16b_copay_pc_amt_min, b16.pbp_b16b_copay_pc_amt_max);
    let en, es_, payEn, payEs;
    if (!prev && !comp) {
      en = "This plan doesn't list routine dental care. Medicare covers only dental care tied to another covered treatment.";
      es_ = "Este plan no incluye atención dental de rutina. Medicare solo cubre atención dental ligada a otro tratamiento cubierto.";
      payEn = "Routine dental not covered"; payEs = "Dental de rutina no cubierto";
    } else {
      const capEn = cmpShared && pvMax ? `The plan pays up to ${usd(pvMax)} ${per(b16.pbp_b16b_maxplan_pv_per, "en")} for all dental care.`
        : [pvMax ? `up to ${usd(pvMax)} ${per(b16.pbp_b16b_maxplan_pv_per, "en")} for preventive care` : "", cmpMax ? `up to ${usd(cmpMax)} ${per(b16.pbp_b16c_maxplan_cmp_per, "en")} for other dental work` : ""].filter(Boolean).join(", and ");
      const capEs = cmpShared && pvMax ? `El plan paga hasta ${usd(pvMax)} ${per(b16.pbp_b16b_maxplan_pv_per, "es")} por toda la atención dental.`
        : [pvMax ? `hasta ${usd(pvMax)} ${per(b16.pbp_b16b_maxplan_pv_per, "es")} por atención preventiva` : "", cmpMax ? `hasta ${usd(cmpMax)} ${per(b16.pbp_b16c_maxplan_cmp_per, "es")} por otros trabajos dentales` : ""].filter(Boolean).join(", y ");
      en = `${prev ? `Exams, cleanings and X-rays are covered${pc ? ` (a cleaning costs ${pc})` : ""}.` : ""} ${comp ? "Fillings, extractions, crowns, dentures and other dental work are covered too." : "Other dental work, such as fillings and dentures, is not listed."} ${cmpShared || !capEn ? capEn : "The plan pays " + capEn + "."}`.replace(/\s+/g, " ").trim();
      es_ = `${prev ? `Los exámenes, limpiezas y radiografías están cubiertos${pc ? ` (una limpieza cuesta ${es(pc)})` : ""}.` : ""} ${comp ? "Los empastes, extracciones, coronas, dentaduras y otros trabajos dentales también están cubiertos." : "Otros trabajos dentales, como empastes y dentaduras, no aparecen."} ${cmpShared || !capEs ? capEs : "El plan paga " + capEs + "."}`.replace(/\s+/g, " ").trim();
      const top = cmpShared ? pvMax : (cmpMax || pvMax);
      payEn = top ? `Plan pays up to ${usd(top)} ${per(cmpShared || !cmpMax ? b16.pbp_b16b_maxplan_pv_per : b16.pbp_b16c_maxplan_cmp_per, "en")}` : "Covered, see your plan for limits";
      payEs = top ? `El plan paga hasta ${usd(top)} ${per(cmpShared || !cmpMax ? b16.pbp_b16b_maxplan_pv_per : b16.pbp_b16c_maxplan_cmp_per, "es")}` : "Cubierto, vea los límites en su plan";
    }
    answers.dental = ans(en, es_, payEn, payEs, cite(y, "pbp_b16_dental", "B-16b Preventive dental, B-16c Comprehensive dental", b16, [
      ["pbp_b16b_bendesc_oe_amo", "16b: Oral exams offered (2 = enhanced)"], ["pbp_b16b_copay_pc_amt_min", "16b: Cleaning copayment"],
      ["pbp_b16b_maxplan_pv_amt", "16b: Maximum plan benefit"], ["pbp_b16b_maxplan_pv_per", "16b: Period (3 = every year)"],
      ["pbp_b16c_bendesc_rs_amo", "16c: Restorative services offered"], ["pbp_b16c_bendesc_pro_amo", "16c: Prosthodontics (dentures) offered"],
      ["pbp_b16c_maxplan_cmp_type", "16c: Max type (1 = shared with 16b)"], ["pbp_b16c_maxplan_cmp_amt", "16c: Maximum plan benefit"]]));
  }

  // vision (routine eye exam + eyewear)
  {
    const exam = b17.pbp_b17a_bendesc_amo_rex ? range(b17.pbp_b17a_copay_amt_rex_min, b17.pbp_b17a_copay_amt_rex_max) || "$0" : null;
    const wearMax = num(b17.pbp_b17b_comb_maxplan_amt) ?? num(b17.pbp_b17b_indv_maxplan_amt_egs);
    const wearPer = b17.pbp_b17b_comb_maxplan_per || b17.pbp_b17b_indv_maxplan_per_egs;
    const wear = b17.pbp_b17b_bendesc_yn === "1";
    answers.vision = ans(
      `${exam ? `A routine eye exam costs ${exam}.` : "This plan doesn't list routine eye exams."} ${wear ? (wearMax ? `The plan pays up to ${usd(wearMax)} ${per(wearPer, "en")} toward glasses or contact lenses.` : "Glasses or contact lenses are covered.") : "Glasses and contacts are not listed, except after cataract surgery."}`,
      `${exam ? `Un examen de la vista de rutina cuesta ${es(exam)}.` : "Este plan no incluye exámenes de la vista de rutina."} ${wear ? (wearMax ? `El plan paga hasta ${usd(wearMax)} ${per(wearPer, "es")} para lentes o lentes de contacto.` : "Los lentes o lentes de contacto están cubiertos.") : "Los lentes no aparecen, salvo después de una cirugía de cataratas."}`,
      `${exam ? `${exam} exam` : "No routine exam"}${wear && wearMax ? `, ${usd(wearMax)} ${per(wearPer, "en")} for eyewear` : ""}`,
      `${exam ? `${es(exam)} examen` : "Sin examen de rutina"}${wear && wearMax ? `, ${usd(wearMax)} ${per(wearPer, "es")} para lentes` : ""}`,
      cite(y, "pbp_b17_eye_exams_wear", "B-17a Eye exams, B-17b Eyewear", b17, [
        ["pbp_b17a_bendesc_amo_rex", "17a: Routine eye exams offered"], ["pbp_b17a_copay_amt_rex_min", "17a: Routine exam copayment"],
        ["pbp_b17b_bendesc_yn", "17b: Eyewear offered (1 = Yes)"], ["pbp_b17b_comb_maxplan_amt", "17b: Combined eyewear maximum"],
        ["pbp_b17b_indv_maxplan_amt_egs", "17b: Eyeglasses maximum"], ["pbp_b17b_comb_maxplan_per", "17b: Period (3 = every year)"]]));
  }

  // cataract (outpatient surgery)
  {
    const asc = cost(b9, "pbp_b9b", { copayMin: "pbp_b9b_copay_mc_amt", copayMax: "pbp_b9b_copay_mc_amt_max", coinsMin: "pbp_b9b_coins_pct_mc", coinsMax: "pbp_b9b_coins_pct_mcmax" });
    const hosp = cost(b9, "pbp_b9a", { copayMin: "pbp_b9a_copay_ohs_amt_min", copayMax: "pbp_b9a_copay_ohs_amt_max", coinsMin: "pbp_b9a_coins_ohs_pct_min", coinsMax: "pbp_b9a_coins_ohs_pct_max" });
    const auth = b9.pbp_b9b_auth_yn === "1";
    if (asc || hosp) answers.cataract = ans(
      `Yes. Medicare covers cataract surgery as outpatient surgery. At a surgery center you pay ${ofc(asc, "en") || "what the plan sets"}; at a hospital outpatient department you pay ${ofc(hosp, "en") || "what the plan sets"}.${auth ? " The plan must approve it first." : ""} One pair of glasses or contacts after the surgery is also covered.`,
      `Sí. Medicare cubre la cirugía de cataratas como cirugía ambulatoria. En un centro de cirugía paga ${ofc(es(asc), "es") || "lo que fije el plan"}; en el departamento ambulatorio de un hospital paga ${ofc(es(hosp), "es") || "lo que fije el plan"}.${auth ? " El plan tiene que aprobarla primero." : ""} También se cubre un par de lentes o lentes de contacto después de la cirugía.`,
      `${asc} at a surgery center, ${hosp} at a hospital`, `${es(asc)} en un centro de cirugía, ${es(hosp)} en un hospital`,
      cite(y, "pbp_b9_outpat_hosp", "B-9b Ambulatory surgical center, B-9a Outpatient hospital", b9, [
        ["pbp_b9b_copay_mc_amt", "9b: Minimum copayment"], ["pbp_b9b_copay_mc_amt_max", "9b: Maximum copayment"],
        ["pbp_b9b_coins_pct_mc", "9b: Minimum coinsurance %"], ["pbp_b9b_coins_pct_mcmax", "9b: Maximum coinsurance %"],
        ["pbp_b9b_auth_yn", "9b: Authorization required? (1 = Yes)"],
        ["pbp_b9a_copay_ohs_amt_min", "9a: Minimum copayment"], ["pbp_b9a_copay_ohs_amt_max", "9a: Maximum copayment"]]));
  }

  // glaucoma (Medicare-covered eye exams)
  {
    const mc = b17.pbp_b17a_copay_yn === "1" ? range(b17.pbp_b17a_copay_amt_mc_min, b17.pbp_b17a_copay_amt_mc_max)
      : b17.pbp_b17a_coins_yn === "1" ? range(b17.pbp_b17a_coins_pct_mc_min, b17.pbp_b17a_coins_pct_mc_max, "%") : null;
    if (mc) answers.glaucoma = ans(
      `Yes. Eye exams to check for or treat eye diseases such as glaucoma are covered by Medicare. You pay ${ofc(mc, "en")} per visit. People at high risk get a glaucoma test once a year.`,
      `Sí. Los exámenes de la vista para detectar o tratar enfermedades como el glaucoma están cubiertos por Medicare. Usted paga ${ofc(es(mc), "es")} por visita. Las personas de alto riesgo reciben una prueba de glaucoma una vez al año.`,
      `${mc} per visit`, `${es(mc)} por visita`,
      cite(y, "pbp_b17_eye_exams_wear", "B-17a Medicare-covered eye exams", b17, [
        ["pbp_b17a_copay_amt_mc_min", "17a: Minimum copayment, Medicare-covered"], ["pbp_b17a_copay_amt_mc_max", "17a: Maximum copayment, Medicare-covered"],
        ["pbp_b17a_coins_pct_mc_min", "17a: Minimum coinsurance %, Medicare-covered"]]));
  }

  // hearing
  {
    const aids = b18.pbp_b18b_bendesc_yn === "1";
    const c = aids ? range(b18.pbp_b18b_copay_at_min_amt, b18.pbp_b18b_copay_at_max_amt) : null;
    const cap = aids && b18.pbp_b18b_maxplan_yn === "1" ? num(b18.pbp_b18b_maxplan_amt) : null;
    const qty = b18.pbp_b18b_bendesc_numv_at;
    answers.hearing = ans(
      aids ? `Yes. Hearing aids are covered${qty ? `, up to ${qty} ${per(b18.pbp_b18b_bendesc_per_at, "en")}` : ""}.${c ? ` You pay ${c} per hearing aid.` : ""}${cap ? ` The plan pays up to ${usd(cap)}${b18.pbp_b18b_maxplan_perear === "1" ? " per ear" : ""}.` : ""}`
        : "This plan doesn't list hearing aids. Medicare covers hearing exams only when your doctor orders them.",
      aids ? `Sí. Los audífonos están cubiertos${qty ? `, hasta ${qty} ${per(b18.pbp_b18b_bendesc_per_at, "es")}` : ""}.${c ? ` Usted paga ${es(c)} por audífono.` : ""}${cap ? ` El plan paga hasta ${usd(cap)}${b18.pbp_b18b_maxplan_perear === "1" ? " por oído" : ""}.` : ""}`
        : "Este plan no incluye audífonos. Medicare cubre exámenes de audición solo cuando su médico los ordena.",
      aids ? [c ? `${c} per hearing aid` : "", cap ? `plan pays up to ${usd(cap)}${b18.pbp_b18b_maxplan_perear === "1" ? " per ear" : ""}` : ""].filter(Boolean).join(", ").replace(/^p/, "P") || "Covered" : "Hearing aids not covered",
      aids ? [c ? `${es(c)} por audífono` : "", cap ? `el plan paga hasta ${usd(cap)}${b18.pbp_b18b_maxplan_perear === "1" ? " por oído" : ""}` : ""].filter(Boolean).join(", ").replace(/^e/, "E") || "Cubierto" : "Audífonos no cubiertos",
      cite(y, "pbp_b18_hearing_exams_aids", "B-18b Hearing aids", b18, [
        ["pbp_b18b_bendesc_yn", "18b: Hearing aids offered (1 = Yes)"], ["pbp_b18b_bendesc_numv_at", "18b: Quantity"],
        ["pbp_b18b_copay_at_min_amt", "18b: Minimum copayment per aid"], ["pbp_b18b_copay_at_max_amt", "18b: Maximum copayment per aid"],
        ["pbp_b18b_maxplan_amt", "18b: Maximum plan benefit"]]));
  }

  // rides
  {
    const on = b10.pbp_b10b_bendesc_yn === "1";
    const unlimited = b10.pbp_b10b_bendesc_lim_pal === "1";
    const trips = b10.pbp_b10b_bendesc_amt_pal;
    const c = on ? (range(b10.pbp_b10b_copay_amt_min, b10.pbp_b10b_copay_amt_max) || "$0") : null;
    answers.rides = ans(
      on ? `Yes. The plan covers rides to plan-approved health care places${unlimited ? " with no set limit" : trips ? `: ${trips} one-way trips ${per(b10.pbp_b10b_bendesc_per_pal, "en")}` : ""}. You pay ${c} per trip.${b10.pbp_b10b_auth_yn === "1" ? " Call the plan ahead to schedule." : ""}` : "This plan doesn't list rides to appointments. Ambulance service is covered when it's medically needed.",
      on ? `Sí. El plan cubre transporte a lugares de atención aprobados por el plan${unlimited ? " sin límite fijo" : trips ? `: ${trips} viajes de ida ${per(b10.pbp_b10b_bendesc_per_pal, "es")}` : ""}. Usted paga ${es(c)} por viaje.${b10.pbp_b10b_auth_yn === "1" ? " Llame al plan antes para programarlo." : ""}` : "Este plan no incluye transporte a citas. La ambulancia está cubierta cuando es médicamente necesaria.",
      on ? `${c} per trip${trips && !unlimited ? `, ${trips} trips ${per(b10.pbp_b10b_bendesc_per_pal, "en")}` : ""}` : "Not covered",
      on ? `${es(c)} por viaje${trips && !unlimited ? `, ${trips} viajes ${per(b10.pbp_b10b_bendesc_per_pal, "es")}` : ""}` : "No cubierto",
      cite(y, "pbp_b10_amb_trans", "B-10b Transportation", b10, [
        ["pbp_b10b_bendesc_yn", "10b: Transportation offered (1 = Yes)"], ["pbp_b10b_bendesc_amt_pal", "10b: Number of trips"],
        ["pbp_b10b_bendesc_per_pal", "10b: Period (3 = every year)"], ["pbp_b10b_bendesc_mt_pal_d", "10b: How you travel"],
        ["pbp_b10b_copay_amt_min", "10b: Copayment"]]));
  }

  // otc
  {
    const own = b13.pbp_b13b_bendesc_otc === "1" && b13.pbp_b13b_maxplan_yn === "1" ? num(b13.pbp_b13b_maxplan_amt) : null;
    let combo = null;
    for (let i = 1; i <= 5; i++) {
      if ((D[`pbp_d_combo_nmc_cats_${i}`] || "").split(";").includes("13b") && D[`pbp_d_combo_max_plan_ben_amt_${i}`]) {
        combo = { name: D[`pbp_d_combo_grp_name_${i}`], amt: num(D[`pbp_d_combo_max_plan_ben_amt_${i}`]), per: D[`pbp_d_combo_max_plan_period_${i}`], i };
        break;
      }
    }
    const offered = b13.pbp_b13b_bendesc_otc === "1";
    const rec = combo ? D : b13;
    answers.otc = ans(
      own ? `Yes. You get ${usd(own)} ${per(b13.pbp_b13b_otc_maxplan_per, "en")} for over-the-counter health items.${b13.pbp_b13b_maxplan_prd_yn === "2" ? " Money you don't use doesn't carry over." : ""}`
        : combo ? `Yes. Over-the-counter items are part of a combined allowance ("${combo.name}") of ${usd(combo.amt)} ${per(combo.per, "en")}, shared with the other items in it.`
        : offered ? "Over-the-counter items are covered. Ask the plan for the amount." : "This plan doesn't list an over-the-counter allowance.",
      own ? `Sí. Recibe ${usd(own)} ${per(b13.pbp_b13b_otc_maxplan_per, "es")} para productos de salud sin receta.${b13.pbp_b13b_maxplan_prd_yn === "2" ? " El dinero que no use no se pasa al siguiente periodo." : ""}`
        : combo ? `Sí. Los productos sin receta son parte de una asignación combinada ("${combo.name}") de ${usd(combo.amt)} ${per(combo.per, "es")}, compartida con lo demás que incluye.`
        : offered ? "Los productos sin receta están cubiertos. Pregunte al plan por la cantidad." : "Este plan no incluye una asignación para productos sin receta.",
      own ? `${usd(own)} ${per(b13.pbp_b13b_otc_maxplan_per, "en")}` : combo ? `${usd(combo.amt)} ${per(combo.per, "en")}, shared` : offered ? "Covered" : "No allowance",
      own ? `${usd(own)} ${per(b13.pbp_b13b_otc_maxplan_per, "es")}` : combo ? `${usd(combo.amt)} ${per(combo.per, "es")}, compartido` : offered ? "Cubierto" : "Sin asignación",
      combo ? cite(y, "pbp_Section_D", "Section D: Combined supplemental benefits", rec, [
        [`pbp_d_combo_grp_name_${combo.i}`, "Combined benefit name"], [`pbp_d_combo_nmc_cats_${combo.i}`, "Benefits included (13b = OTC)"],
        [`pbp_d_combo_max_plan_ben_amt_${combo.i}`, "Maximum plan benefit"], [`pbp_d_combo_max_plan_period_${combo.i}`, "Period (3 = every year, 5 = every 3 months)"]])
        : cite(y, "pbp_b13_other_services", "B-13b Over-the-counter items", b13, [
          ["pbp_b13b_bendesc_otc", "13b: OTC offered (1 = Yes)"], ["pbp_b13b_maxplan_amt", "13b: Maximum plan benefit"],
          ["pbp_b13b_otc_maxplan_per", "13b: Period (5 = every 3 months)"], ["pbp_b13b_maxplan_prd_yn", "13b: Unused amount carries over? (2 = No)"]]));
  }

  // drugs
  if (partD) {
    const tiers = (Y.tiers[bid] || []).filter((t) => t.mrx_tier_id).sort((a, b) => a.mrx_tier_id - b.mrx_tier_id);
    const tcost = (t) => t.mrx_tier_rstd_copay_1m ? usd(num(t.mrx_tier_rstd_copay_1m)) : t.mrx_tier_rstd_coins_1m ? `${num(t.mrx_tier_rstd_coins_1m)}%` : null;
    const list = tiers.map((t) => [t.mrx_tier_label_list || `Tier ${t.mrx_tier_id}`, tcost(t)]).filter((x) => x[1]);
    const ded = L["Annual Part D Deductible Amount"];
    const dedN = num(ded);
    const rec = Object.assign({}, L, ...tiers.map((t) => ({ [`tier ${t.mrx_tier_id}: ${t.mrx_tier_label_list}`]: tcost(t) })));
    answers.drugs = ans(
      `${dedN ? `There is a ${usd(dedN)} drug deductible for some tiers.` : "There is no drug deductible."} For a one-month supply at a standard network pharmacy you pay: ${list.map(([n, c]) => `${n} ${c}`).join("; ")}. The drug must be on the plan's drug list. You never pay more than ${usd(num(L["Part D Out-of-Pocket (OOP) Threshold"]))} a year for covered drugs.`,
      `${dedN ? `Hay un deducible de medicamentos de ${usd(dedN)} para algunos niveles.` : "No hay deducible de medicamentos."} Por un suministro de un mes en una farmacia estándar de la red usted paga: ${list.map(([n, c]) => `${n} ${c}`).join("; ")}. El medicamento tiene que estar en la lista del plan. Nunca paga más de ${usd(num(L["Part D Out-of-Pocket (OOP) Threshold"]))} al año por medicamentos cubiertos.`,
      "By tier: " + list.map(([, c]) => c).join(", "), "Por nivel: " + list.map(([, c]) => c).join(", "),
      cite(y, "pbp_mrx_tier", "Part D tiers, standard retail, 1-month supply", rec, [
        ["Annual Part D Deductible Amount", "Annual Part D deductible (Landscape)"], ["Part D Out-of-Pocket (OOP) Threshold", "Part D out-of-pocket threshold (Landscape)"],
        ...tiers.map((t) => [`tier ${t.mrx_tier_id}: ${t.mrx_tier_label_list}`, `Tier ${t.mrx_tier_id} (${t.mrx_tier_label_list})`])]));
  }

  // call
  if (memberPhone) answers.call = ans(
    `Call ${org} Member Services at ${memberPhone} (TTY ${tty}). Calls are free. Interpreters are free too.`,
    `Llame a Servicios para Miembros de ${org} al ${memberPhone} (TTY ${tty}). La llamada es gratis. Los intérpretes también son gratis.`,
    "Free call", "Llamada gratis",
    cite(y, "pbp_Section_A", "Section A: Plan contacts", A, [
      ["pbp_a_curmbr_phone", "Customer service phone, current members"], ["pbp_a_ttytdd_curmbr_phone", "TTY, current members"],
      ["pbp_a_org_website", "Website"]]));

  if (dual) for (const t of ["doctor", "er", "cataract", "glaucoma"]) {
    if (answers[t] && /[1-9]/.test(answers[t].pay.en.replace(/\$0\b/g, ""))) {
      answers[t].a.en += DUAL_NOTE.en; answers[t].a.es += DUAL_NOTE.es;
    }
  }
  const has = dual ? ["medicare", "medicaid"] : ["medicare"];
  return {
    id: bid, year: y, real: true, name, org, has, phone: memberPhone, tty,
    type: L["Plan Type"], snp: snp === "Not Applicable" ? null : snp,
    website: A.pbp_a_org_website || null,
    kind: {
      en: dual ? `Medicare Advantage for people with both Medicare and Medicaid, ${usd(premium)} a month`
        : snp === "Chronic or Disabling Condition" ? `Medicare Advantage for people with ${conditions(L["Chronic or Disabling Condition SNP (C-SNP) Condition Type"], "en") || "certain long-term conditions"}, ${usd(premium)} a month`
        : snp === "Institutional" ? `Medicare Advantage for people who need nursing-home level care, ${usd(premium)} a month`
        : `Medicare Advantage ${L["Plan Type"]}, ${usd(premium)} a month${giveback ? `, lowers your Part B premium by ${usd(giveback)}` : ""}`,
      es: dual ? `Medicare Advantage para personas con Medicare y Medicaid, ${usd(premium)} al mes`
        : snp === "Chronic or Disabling Condition" ? `Medicare Advantage para personas con ${conditions(L["Chronic or Disabling Condition SNP (C-SNP) Condition Type"], "es") || "ciertas condiciones de largo plazo"}, ${usd(premium)} al mes`
        : snp === "Institutional" ? `Medicare Advantage para personas que necesitan cuidado de nivel de asilo, ${usd(premium)} al mes`
        : `Medicare Advantage ${L["Plan Type"]}, ${usd(premium)} al mes${giveback ? `, baja su prima de la Parte B en ${usd(giveback)}` : ""}`,
    },
    docTitle: `CMS plan data ${y}`,
    answers,
  };
}

function plansFor(Y) {
  const keep = /^(HMO|HMOPOS|HMO-POS|Local PPO|PPO|Regional PPO)/i;
  return Y.landscape
    .filter((L) => ["MA", "MA-PD", "SNP"].includes(L["Contract Category Type"]) && keep.test(L["Plan Type"]) && /^H/.test(L["Contract ID"]))
    .map((L) => buildPlan(Y, L))
    .sort((a, b) => a.org.localeCompare(b.org) || a.name.localeCompare(b.name));
}

const cur = loadYear(args.year, args.pbp, args.landscape);
const plans = plansFor(cur);

// Upcoming changes: the same plan id in the year before, topic by topic.
let changes = [];
if (args["prev-year"]) {
  const prev = plansFor(loadYear(args["prev-year"], args["prev-pbp"], args["prev-landscape"]));
  const old = Object.fromEntries(prev.map((p) => [p.id, p]));
  for (const p of plans) {
    const o = old[p.id];
    if (!o) continue;
    for (const [topic, a] of Object.entries(p.answers)) {
      const b = o.answers[topic];
      if (b && b.pay.en !== a.pay.en) changes.push({ plan_id: p.id, topic, before: b, after: a });
    }
  }
  plans.forEach((p) => { p.newPlan = !old[p.id]; });
}

const slug = `${args.state}-${args.county}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const outDir = path.join(ROOT, "data", "real");
fs.mkdirSync(outDir, { recursive: true });
const meta = { state: args.state, county: args.county, year: cur.year, prevYear: args["prev-year"] ? Number(args["prev-year"]) : null,
  built: new Date().toISOString().slice(0, 10), sources: [PBP_URL(cur.year), LAND_URL] };
const payload = { meta, plans, changes };
fs.writeFileSync(path.join(outDir, `${slug}-${cur.year}.json`), JSON.stringify(payload));
fs.writeFileSync(path.join(outDir, `${slug}-${cur.year}.js`),
  `/* Generated by ingest/cms-county.mjs from CMS public files. Do not edit by hand. */\nwindow.REAL = ${JSON.stringify(payload)};\n`);
const topics = {};
plans.forEach((p) => Object.keys(p.answers).forEach((t) => { topics[t] = (topics[t] || 0) + 1; }));
console.log(`${plans.length} plans for ${args.county}, ${args.state} (${cur.year}); ${changes.length} changes from ${args["prev-year"] || "-"}`);
console.log("answers per topic:", JSON.stringify(topics));
