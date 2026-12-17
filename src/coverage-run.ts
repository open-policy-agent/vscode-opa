"use strict";

export interface CoverageReport {
  files: Record<string, unknown>;
}

export interface CoverageRunResult {
  report?: CoverageReport;
  error?: string;
}

// parseCoverageRun interprets the output of `opa test --coverage --format json`.
// When tests fail, newer OPA versions still write the report to stdout and the
// test results to stderr, while older versions write only the results, to
// stdout.
export function parseCoverageRun(code: number, stdout: string, stderr: string): CoverageRunResult {
  const report = parseReport(stdout);
  if (report === undefined) {
    return { error: stdout !== "" ? stdout : stderr };
  }

  if (code !== 0 && stderr !== "") {
    return { report, error: stderr };
  }

  return { report };
}

function parseReport(stdout: string): CoverageReport | undefined {
  try {
    const parsed = JSON.parse(stdout);
    if (typeof parsed?.files === "object" && parsed.files !== null) {
      return parsed;
    }
  } catch {
    // not a coverage report
  }

  return undefined;
}
