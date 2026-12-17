"use strict";

import * as assert from "node:assert";
import { describe, it } from "node:test";
import { parseCoverageRun } from "./coverage-run";

const report = { files: { "policy.rego": { covered: [] } }, coverage: 100 };
const reportJSON = JSON.stringify(report);
const failures = "data.test.test_fail: FAIL (1ms)\n----\nPASS: 1/2\nFAIL: 1/2\n";

describe("parseCoverageRun", () => {
  it("returns the report when tests pass", () => {
    assert.deepStrictEqual(parseCoverageRun(0, reportJSON, ""), { report });
  });

  it("returns the report and the test results when tests fail", () => {
    assert.deepStrictEqual(parseCoverageRun(1, reportJSON, failures), { report, error: failures });
  });

  it("returns only the test results from OPA versions without a report on failure", () => {
    assert.deepStrictEqual(parseCoverageRun(1, failures, "data.test.test_fail: FAIL (1ms)\n"), { error: failures });
  });

  it("returns stderr when there is no output", () => {
    const compileError = "1 error occurred: policy.rego:3: rego_parse_error: unexpected eof token\n";
    assert.deepStrictEqual(parseCoverageRun(1, "", compileError), { error: compileError });
  });

  it("does not treat other JSON as a report", () => {
    const errors = JSON.stringify({ errors: [{ message: "boom" }] });
    assert.deepStrictEqual(parseCoverageRun(1, errors, ""), { error: errors });
  });
});
