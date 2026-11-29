/**
 * Basic, dependency-free validation for reviewed translation candidates.
 * Run: node scripts/validate-translations.mjs
 *
 * Scope is intentionally limited to files marked "translated" in the
 * root translation-manifest.json. Remaining Chinese upstream pages are
 * not yet translations and should not fail this check.
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const manifestPath = resolve(root, "translation-manifest.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const entries = Object.entries(manifest.files ?? {}).filter(
  ([, entry]) => entry.status === "translated",
);

const errors = [];

if (entries.length === 0) {
  errors.push("No translated files are recorded in translation-manifest.json.");
}

for (const [relativePath, entry] of entries) {
  const filePath = resolve(root, relativePath);
  if (!filePath.startsWith(root + "/")) {
    errors.push(`Unsafe manifest path: ${relativePath}`);
    continue;
  }

  if (!existsSync(filePath)) {
    errors.push(`Missing translated file: ${relativePath}`);
    continue;
  }

  if (!/^[a-f0-9]{40}$/.test(entry.sourceBlobSha ?? "")) {
    errors.push(`Missing or invalid sourceBlobSha for ${relativePath}`);
  }

  const markdown = readFileSync(filePath, "utf8");
  if (!markdown.startsWith("---\n")) {
    errors.push(`Missing YAML frontmatter: ${relativePath}`);
  }

  const fenced = markdown.match(/^\s*```/gm) ?? [];
  if (fenced.length % 2 !== 0) {
    errors.push(`Unbalanced fenced code blocks: ${relativePath}`);
  }

  // Technical examples sometimes include non-English string literals.
  // Check human-readable prose without changing code examples.
  const prose = markdown
    .replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, "")
    .replace(/`[^`\n]*`/g, "");

  if (/[\u3400-\u9fff]/u.test(prose)) {
    errors.push(`Chinese text remains outside code fences: ${relativePath}`);
  }
}

if (errors.length > 0) {
  console.error("English translation validation failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(
    `English translation validation passed for ${entries.length} tracked Markdown files.`,
  );
}
