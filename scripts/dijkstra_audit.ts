/**
 * Dijkstra Structural Audit Script
 *
 * Scans `src/` for structural health indicators:
 * - Oversized files (candidates for Divide and Conquer)
 * - Raw `{@html ...}` usage in Svelte components
 * - Direct `navigator.clipboard.writeText` calls outside `src/utils/clipboard.ts`
 *
 * Outputs a Markdown report to stdout (suitable for GitHub Actions Step Summary).
 */

const MAX_TS_LINES = 160;
const MAX_SVELTE_LINES = 220;

interface Finding {
  category: "size" | "raw-html" | "clipboard-duplication";
  file: string;
  detail: string;
}

async function collectFiles(
  dir: string,
  results: string[] = [],
): Promise<string[]> {
  for await (const entry of Deno.readDir(dir)) {
    const fullPath = `${dir}/${entry.name}`;
    if (entry.isDirectory) {
      await collectFiles(fullPath, results);
    } else if (
      entry.isFile &&
      (entry.name.endsWith(".ts") || entry.name.endsWith(".svelte"))
    ) {
      results.push(fullPath);
    }
  }
  return results;
}

async function main() {
  const files = (await collectFiles("src")).sort();
  const findings: Finding[] = [];
  let totalLines = 0;

  for (const file of files) {
    const content = await Deno.readTextFile(file);
    const lines = content.split("\n");
    const lineCount = lines.length;
    totalLines += lineCount;

    const limit = file.endsWith(".svelte") ? MAX_SVELTE_LINES : MAX_TS_LINES;
    if (lineCount > limit) {
      findings.push({
        category: "size",
        file,
        detail:
          `${lineCount} lines (threshold: ${limit}) — consider decomposing into smaller modules/components`,
      });
    }

    if (file.endsWith(".svelte") && content.includes("{@html")) {
      findings.push({
        category: "raw-html",
        file,
        detail:
          "Uses `{@html ...}` — consider separating data computation and declarative template rendering",
      });
    }

    if (
      file !== "src/utils/clipboard.ts" &&
      content.includes("navigator.clipboard.writeText")
    ) {
      findings.push({
        category: "clipboard-duplication",
        file,
        detail:
          "Direct `navigator.clipboard.writeText` call — reuse `src/utils/clipboard.ts` or `CopyButton.svelte`",
      });
    }
  }

  const reportLines: string[] = [
    "## Dijkstra Structural Audit Report",
    "",
    `- Scanned files: **${files.length}** (${totalLines} lines total)`,
    `- Thresholds: TypeScript <= ${MAX_TS_LINES} lines, Svelte <= ${MAX_SVELTE_LINES} lines`,
    `- Findings: **${findings.length}**`,
    "",
  ];

  if (findings.length === 0) {
    reportLines.push("No structural findings detected. Codebase is clean!");
  } else {
    reportLines.push("| Category | File | Detail |");
    reportLines.push("| :--- | :--- | :--- |");
    for (const f of findings) {
      reportLines.push(`| \`${f.category}\` | \`${f.file}\` | ${f.detail} |`);
    }
  }

  console.log(reportLines.join("\n"));
}

if (import.meta.main) {
  await main();
}
