#!/usr/bin/env node
import { readFileSync } from "node:fs";

const file = process.argv[2] || "index.html";
let html;
try {
  html = readFileSync(file, "utf8");
} catch (error) {
  console.error(`Cannot read ${file}: ${error.message}`);
  process.exit(2);
}

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]);
const counts = new Map();
for (const id of ids) counts.set(id, (counts.get(id) || 0) + 1);
const duplicates = [...counts].filter(([, count]) => count > 1);
const inlineHandlers = [...html.matchAll(/\bon(?:click|change|input|submit|keydown|keyup|load)=["']/gi)].length;
const htmlSinks = [...html.matchAll(/\.innerHTML\s*=/g)].length;
const dynamicImports = [...html.matchAll(/import\s*\(/g)].length;
const externalScripts = [...html.matchAll(/<script[^>]+src=["']([^"']+)/gi)].map((m) => m[1]);
const hasServiceRole = /service[_-]?role|sb_secret_/i.test(html);
const report = {
  file,
  bytes: Buffer.byteLength(html, "utf8"),
  lines: html.split(/\r?\n/).length,
  elementIds: ids.length,
  uniqueElementIds: counts.size,
  duplicateIds: duplicates.map(([id, count]) => ({ id, count })),
  inlineEventHandlers: inlineHandlers,
  innerHTMLAssignments: htmlSinks,
  dynamicImports: dynamicImports,
  externalScriptSources: externalScripts,
  possiblePrivilegedKeyInClient: hasServiceRole
};
console.log(JSON.stringify(report, null, 2));

if (duplicates.length || hasServiceRole) process.exitCode = 1;
