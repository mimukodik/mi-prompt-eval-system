import assert from "node:assert/strict"
import { test } from "node:test"
import { audit, isAffected } from "./audit.mjs"

const advisory = (range, name = "Blood toolchain") => ({
  ghsa_id: "GHSA-test", severity: "high", summary: "A problem", html_url: "https://example.invalid",
  vulnerabilities: [{ package: { name }, vulnerable_version_range: range, patched_versions: "0.0.24" }],
})

test("a version is compared by its numbers", () => {
  assert.ok(isAffected("0.0.23", "<= 0.0.23"))
  assert.ok(isAffected("0.0.9", "< 0.0.10"))
  assert.ok(!isAffected("0.0.28", "<= 0.0.23"))
  assert.ok(isAffected("0.0.20", ">= 0.0.19, < 0.0.21"))
  assert.ok(!isAffected("0.0.18", ">= 0.0.19, < 0.0.21"))
})

test("an affected version is a finding, a fixed one is none", () => {
  assert.equal(audit("0.0.23", [advisory("<= 0.0.23")], "").length, 1)
  assert.equal(audit("0.0.24", [advisory("<= 0.0.23")], "").length, 0)
})

test("a range that cannot be read is a finding", () => {
  for (const range of ["", "all versions", null]) {
    assert.match(audit("0.0.28", [advisory(range)], "")[0], /has to be read by a person/u)
  }
})

test("a package of Blood counts only when package.lock names it", () => {
  assert.equal(audit("0.0.23", [advisory("<= 0.0.23", "http")], "").length, 0)
  assert.equal(audit("0.0.23", [advisory("<= 0.0.23", "http")], 'name: "http"').length, 1)
})
