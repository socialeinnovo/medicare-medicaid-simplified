-- Medicare and Medicaid, Simplified: one database behind the body map,
-- the buttons and the chat. Every answer row points at a source row, so
-- nothing is shown without the page it came from.

PRAGMA foreign_keys = ON;

-- Where a fact came from: a paragraph of a plan document, a CMS file row,
-- or a glossary entry.
CREATE TABLE sources (
  id         TEXT PRIMARY KEY,         -- e.g. "dual:2027:p47a"
  kind       TEXT NOT NULL,            -- plan_document | cms_file | glossary
  plan_id    TEXT,                     -- null for sources that are not one plan's
  year       INTEGER,
  document   TEXT NOT NULL,            -- "Evidence of Coverage 2027", "PBP 2027 Section B"
  page       INTEGER,
  section    TEXT,
  title      TEXT,
  text       TEXT NOT NULL,            -- the exact words, kept as written
  url        TEXT
);

-- One row per plan per year. A plan keeps its id across years so that
-- "upcoming changes" can compare one year with the next.
CREATE TABLE plans (
  id           TEXT NOT NULL,
  year         INTEGER NOT NULL,
  name         TEXT NOT NULL,
  medicare     INTEGER NOT NULL DEFAULT 0,  -- 1 if the plan needs Medicare
  medicaid     INTEGER NOT NULL DEFAULT 0,  -- 1 if the plan needs Medicaid
  kind_en      TEXT,
  kind_es      TEXT,
  phone        TEXT,
  state        TEXT,                        -- two-letter, null for demo plans
  county       TEXT,
  demo         INTEGER NOT NULL DEFAULT 0,  -- 1 for the made-up sample plans
  PRIMARY KEY (id, year)
);

-- The questions people ask, in both languages, with match keywords.
CREATE TABLE topics (
  id    TEXT PRIMARY KEY,
  q_en  TEXT NOT NULL,
  q_es  TEXT NOT NULL
);
CREATE TABLE topic_keywords (
  topic_id TEXT NOT NULL REFERENCES topics(id),
  keyword  TEXT NOT NULL               -- stored already normalized (lowercase, no accents)
);

-- A plan's answer to a topic for one year.
CREATE TABLE benefits (
  plan_id    TEXT NOT NULL,
  year       INTEGER NOT NULL,
  topic_id   TEXT NOT NULL REFERENCES topics(id),
  answer_en  TEXT NOT NULL,
  answer_es  TEXT NOT NULL,
  pay_en     TEXT,
  pay_es     TEXT,
  source_id  TEXT NOT NULL REFERENCES sources(id),
  PRIMARY KEY (plan_id, year, topic_id),
  FOREIGN KEY (plan_id, year) REFERENCES plans(id, year)
);

-- Body map (left side) and needs with no body part (right side).
CREATE TABLE areas (
  id        TEXT PRIMARY KEY,
  label_en  TEXT NOT NULL,
  label_es  TEXT NOT NULL,
  detailed  INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE services (
  area_id   TEXT REFERENCES areas(id),  -- null for a need with no body part
  label_en  TEXT NOT NULL,
  label_es  TEXT NOT NULL,
  topic_id  TEXT NOT NULL REFERENCES topics(id),
  position  INTEGER NOT NULL
);

-- Plain-language glossary.
CREATE TABLE terms (
  id      TEXT PRIMARY KEY,
  term_en TEXT NOT NULL,
  term_es TEXT NOT NULL,
  def_en  TEXT NOT NULL,
  def_es  TEXT NOT NULL,
  aliases TEXT NOT NULL DEFAULT ''      -- normalized, separated by "|"
);

-- Help that needs its own sign-up or qualification (real programs, not plan
-- documents). Kept as the bilingual JSON from data/programs.js.
CREATE TABLE programs (
  id    TEXT PRIMARY KEY,
  show  TEXT NOT NULL,                  -- medicare | medicareOnly | medicaid | medicarePlan | all
  data  TEXT NOT NULL
);

-- What changes for a plan from one year to the next ("Upcoming changes").
CREATE VIEW benefit_changes AS
SELECT n.plan_id, o.year AS from_year, n.year AS to_year, n.topic_id,
       o.pay_en AS old_pay_en, n.pay_en AS new_pay_en,
       o.pay_es AS old_pay_es, n.pay_es AS new_pay_es,
       o.answer_en AS old_answer_en, n.answer_en AS new_answer_en,
       o.answer_es AS old_answer_es, n.answer_es AS new_answer_es,
       o.source_id AS old_source_id, n.source_id AS new_source_id
FROM benefits n
JOIN benefits o ON o.plan_id = n.plan_id AND o.topic_id = n.topic_id AND o.year = n.year - 1
WHERE COALESCE(o.pay_en, '') <> COALESCE(n.pay_en, '')
   OR o.answer_en <> n.answer_en;
