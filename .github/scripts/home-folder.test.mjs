import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { homeFolder } from "./home-folder.mjs"

const script = fileURLToPath(new URL("home-folder.mjs", import.meta.url))
// The paths are put together here, so that this file holds none itself.
const person = "jdoe"
const home = ["", "home", person].join("/")
const users = ["", "Users", person].join("/")
const windows = (drive, folder, separator) => [drive, folder, person].join(separator)

const found = [
  home,
  users,
  windows("C:", "Users", "\\"),
  windows("c:", "users", "/"),
  windows("c:", "users", "\\/"),
  encodeURIComponent(`${home}/project`),
  encodeURIComponent(windows("C:", "Users", "\\")),
  `https://example.com/open?file=${encodeURIComponent(users)}`,
  ["..", "..", "home", person].join("/"),
  ["..", "Users", person].join("\\"),
  ["", "mnt", "c", "users", person].join("/"),
  ["", "mnt", "c", "Users", person].join("-"),
  ["", "Users", person, "app"].join("-"),
]

const allowed = [
  "/Users/<name>/project", "/home/$USER", "C:\\Users\\<name>", "c:/users/<name>", "%2Fhome%2F%24USER",
  "/home/runner/work", "-home-runner-work", "nav-home-icon", "stay-at-home-office",
  "https://example.com/home/page", "https://example.com/Users/17", encodeURIComponent("https://example.com/Users/17"),
  "http://users/list", "../homepage/index",
]

// Runs the script on files with the given contents. Nothing that it prints may hold the path.
function run(command, ...contents) {
  const folder = mkdtempSync(join(tmpdir(), "home-folder-"))
  try {
    const files = contents.map((content, index) => {
      const file = join(folder, String(index))
      writeFileSync(file, content)
      return file
    })
    const { status, stdout, stderr } = spawnSync(process.execPath, [script, command, ...files], { encoding: "utf8" })
    assert.ok(!(stdout + stderr).includes(person))
    return { status, stderr }
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}

for (const [index, text] of found.entries()) {
  test(`the pattern finds form ${index + 1}`, () => assert.ok(homeFolder.test(text)))
}

for (const text of allowed) {
  test(`the pattern accepts ${text}`, () => assert.ok(!homeFolder.test(text)))
}

test("the check of texts names the text and the line, never the path", () => {
  const { status, stderr } = run("text", "clean\n", `clean\n${home}\n`)
  assert.equal(status, 3)
  assert.match(stderr, /^home folder in text 2, line 2$/mu)
  assert.equal(run("text", "clean\n").status, 0)
})

const events = [
  ["an issue", { issue: { title: "clean", body: `clean\n${home}` } }, "the text, line 2"],
  ["the title of an issue", { issue: { title: home, body: null } }, "the title, line 1"],
  ["a comment", { comment: { body: home }, issue: { title: "clean", body: "clean" } }, "the text, line 1"],
  ["a review", { review: { body: users }, pull_request: { title: "clean", body: "clean" } }, "the text, line 1"],
]

for (const [kind, event, place] of events) {
  test(`the check of an event finds the path in ${kind}`, () => {
    const { status, stderr } = run("event", JSON.stringify(event))
    assert.equal(status, 3)
    assert.ok(stderr.includes(`home folder in ${place}\n`))
  })
}

test("the check of an event reads only the new text", () => {
  assert.equal(run("event", JSON.stringify({ comment: { body: "clean" }, issue: { title: home, body: home } })).status, 0)
  assert.equal(run("event", JSON.stringify({ review: { body: null }, pull_request: { title: home, body: home } })).status, 0)
})

test("a check that cannot run ends with 1, not with the status of a finding", () => {
  assert.equal(run("event", "{}").status, 1)
  assert.equal(run("event", "null").status, 1)
  assert.equal(run("text").status, 1)
  assert.equal(run("other", "clean").status, 1)
})
