#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const en = JSON.parse(readFileSync(resolve("i18n/en.json"), "utf8"));
const ur = JSON.parse(readFileSync(resolve("i18n/ur.json"), "utf8"));

function flatten(obj, prefix = "") {
  return Object.entries(obj).flatMap(([k, v]) => {
    const key = prefix ? `${prefix}.${k}` : k;
    return typeof v === "object" && v !== null ? flatten(v, key) : [key];
  });
}

const enKeys = new Set(flatten(en));
const urKeys = new Set(flatten(ur));

const missingInUr = [...enKeys].filter((k) => !urKeys.has(k));
const missingInEn = [...urKeys].filter((k) => !enKeys.has(k));

if (missingInUr.length || missingInEn.length) {
  console.error("i18n mismatch:", { missingInUr, missingInEn });
  process.exit(1);
}
console.log(`i18n check passed (${enKeys.size} keys matched in en.json & ur.json).`);
