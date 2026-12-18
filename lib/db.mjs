// Shared helpers for the database: open it, and normalize text the same way
// app.js does (lowercase, no accents, letters and digits only).
import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const DB_PATH = process.env.MMS_DB || path.join(ROOT, "db", "portal.sqlite");

export function openDb(file = DB_PATH, opts = {}) {
  const db = new DatabaseSync(file, opts);
  db.exec("PRAGMA foreign_keys = ON");
  return db;
}

export function norm(s) {
  return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}
