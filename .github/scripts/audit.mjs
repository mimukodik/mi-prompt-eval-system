// Compares the pinned Blood version with the security advisories that Blood has published on GitHub.
// usage: node .github/scripts/audit.mjs <version> <file with one advisory as JSON on each line>
// SHORTCUT: only Blood's own repository; when package.lock names a package of somebody else, its repository has to be asked too.
import { existsSync, readFileSync } from "node:fs"

const toolchain = "Blood toolchain"

function parse(version) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)$/u.exec(version.trim())
  if (match === null) throw new Error(`Cannot read the version "${version}"`)
  return match.slice(1).map(Number)
}

function compare(left, right) {
  const index = left.findIndex((part, position) => part !== right[position])
  return index === -1 ? 0 : left[index] - right[index]
}

const holds = {
  "<": (order) => order < 0,
  "<=": (order) => order <= 0,
  ">": (order) => order > 0,
  ">=": (order) => order >= 0,
  "=": (order) => order === 0,
}

// A range is a list such as ">= 0.0.10, <= 0.0.23". A range that cannot be read throws, so it never counts as harmless.
export function isAffected(version, range) {
  return range.split(",").map((part) => {
    const match = /^\s*(<=|>=|<|>|=)\s*(\S+)\s*$/u.exec(part)
    if (match === null) throw new Error(`Cannot read the affected versions "${range}"`)
    return holds[match[1]](compare(parse(version), parse(match[2])))
  }).every(Boolean)
}

// The findings as lines of text. `lock` is the text of package.lock: a package of Blood counts only when it is used.
export function audit(version, advisories, lock) {
  return advisories.flatMap((advisory) => advisory.vulnerabilities.flatMap((vulnerability) => {
    const name = vulnerability.package?.name ?? toolchain
    if (name !== toolchain && !lock.includes(name)) return []
    try {
      if (!isAffected(version, vulnerability.vulnerable_version_range ?? "")) return []
      return [`${advisory.ghsa_id} (${advisory.severity}) ${name}: ${advisory.summary}. Fixed in: ${vulnerability.patched_versions || "no version yet"}. ${advisory.html_url}`]
    } catch (error) {
      return [`${advisory.ghsa_id} has to be read by a person: ${error.message}. ${advisory.html_url}`]
    }
  }))
}

if (import.meta.main) {
  const [version, file] = process.argv.slice(2)
  if (version === undefined || file === undefined) throw new Error("usage: node .github/scripts/audit.mjs <version> <file>")
  parse(version)
  const advisories = readFileSync(file, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line))
  // Blood has published advisories, so an empty answer means that the question failed.
  if (advisories.length === 0) throw new Error("GitHub returned no advisory of Blood")
  const findings = audit(version, advisories, existsSync("package.lock") ? readFileSync("package.lock", "utf8") : "")
  for (const finding of findings) console.error(finding)
  console.log(`Compared Blood ${version} with ${advisories.length} advisories: ${findings.length} findings.`)
  process.exitCode = findings.length === 0 ? 0 : 3
}
