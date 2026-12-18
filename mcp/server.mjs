#!/usr/bin/env node
// MCP server for Medicare and Medicaid, Simplified.
//   node mcp/server.mjs            (stdio; build the database first: npm run build:db)
// Every tool answers from db/portal.sqlite and returns the source page and
// exact words for each answer. The tools never recommend or sell a plan.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from "node:fs";
import { DB_PATH, openDb } from "../lib/db.mjs";
import * as q from "./queries.mjs";

if (!fs.existsSync(DB_PATH)) {
  console.error(`No database at ${DB_PATH}. Run: npm run build:db`);
  process.exit(1);
}
const db = openDb(DB_PATH, { readOnly: true });

const server = new McpServer({ name: "medicare-medicaid-simplified", version: "0.1.0" }, {
  instructions:
    "Answer only from these tools and always show the citation (document, page and quoted text). " +
    "If a tool says it has no answer, say so; never guess. Never recommend, rank or sell a plan. " +
    "For enrollment or personal advice, point to the plan's Member Services or a free SHIP counselor " +
    "(SHINE in Florida) or 1-800-MEDICARE. Answer in the person's language (en or es).",
});

const lang = z.enum(["en", "es"]).default("en").describe("Language of the answer");
const json = (data) => ({ content: [{ type: "text", text: JSON.stringify(data, null, 2) }] });
const tool = (name, description, shape, fn) =>
  server.registerTool(name, { description, inputSchema: shape, annotations: { readOnlyHint: true } },
    async (args) => json(fn(db, args)));

tool("list_plans",
  "List the plans in the database: real Medicare Advantage plans from CMS data (by state and county) and made-up sample plans. Pass medicare and medicaid to list only plans that fit what the person has, and query to find a plan by the name on the card.",
  { medicare: z.boolean().optional(), medicaid: z.boolean().optional(), year: z.number().int().optional(),
    state: z.string().optional().describe("Two-letter state, e.g. FL"), county: z.string().optional().describe("e.g. Miami-Dade"),
    query: z.string().optional().describe("Part of the plan name or company, as on the member card"),
    demo: z.boolean().optional().describe("true for the made-up sample plans only, false for real CMS plans only"), lang },
  q.listPlans);

tool("list_topics", "List the coverage questions the database can answer.", { lang }, q.listTopics);

tool("find_coverage",
  "What a plan covers and what the person pays, with the page and exact words it came from. " +
  "Give a free-text question, or a topic_id from list_topics or body_area_services.",
  { question: z.string().optional(), topic_id: z.string().optional(),
    plan_ids: z.array(z.string()).optional().describe("Limit to these plans"),
    year: z.number().int().optional(), lang },
  q.findCoverage);

tool("body_area_services",
  "The body map. Without area_id, list the body areas and the needs with no body part. " +
  "With area_id, list that area's services; each points at a topic_id for find_coverage.",
  { area_id: z.string().optional(), lang },
  q.servicesForArea);

tool("plan_changes",
  "Upcoming changes: what is different in a plan from the year before to_year, with both citations.",
  { plan_id: z.string().optional(), to_year: z.number().int().optional(), lang },
  q.planChanges);

tool("explain_term", "Plain-language meaning of an insurance term, such as copay, D-SNP or Part B.",
  { term: z.string(), lang },
  q.explainTerm);

tool("search_sources",
  "Search the text of the plan documents and return matching paragraphs with their pages. " +
  "Use when find_coverage has no topic for the question.",
  { query: z.string(), plan_id: z.string().optional(), limit: z.number().int().min(1).max(20).optional() },
  q.searchSources);

tool("extra_help_programs",
  "Help that does not come with a plan automatically: programs to apply for (Extra Help, Medicare Savings " +
  "Programs, Medicaid, SNAP, long-term care at home) and plan extras to qualify for. Each has who may qualify, " +
  "who to call, and the questions to ask on the call.",
  { medicare: z.boolean().optional(), medicaid: z.boolean().optional(),
    plan_ids: z.array(z.string()).optional(), lang },
  q.extraHelp);

await server.connect(new StdioServerTransport());
