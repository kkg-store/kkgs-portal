#!/usr/bin/env node
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const noticesPath = resolve(process.cwd(), "docs/THIRD_PARTY_NOTICES.md");
if (!existsSync(noticesPath)) {
  console.error("Missing docs/THIRD_PARTY_NOTICES.md");
  process.exit(1);
}
console.log("License check passed: docs/THIRD_PARTY_NOTICES.md present.");
