// Finds the path of a home folder on somebody's computer in a text that somebody wrote on GitHub.
// The workflows run it without an install, so it imports nothing from npm.
import { readFileSync } from "node:fs"

// A letter of a name outside ASCII can also be encoded as in a web address.
const encodedName = String.raw`(?:[\p{L}\p{N}_]|%[C-Fc-f][\dA-Fa-f]%[89ABab])`
// The folder of the GitHub runners is nobody's home.
const notRunner = String.raw`(?!runner(?!\.?[\p{L}\p{N}_-]))`
const relativeSeparator = String.raw`(?:\\+|\\*\/|%2[Ff]|%5[Cc])`
const driveSeparators = String.raw`(?:\\|\/|%2[Ff]|%5[Cc])+`

// The home folder of a person on macOS, Linux or Windows. A placeholder such as `<name>`, a web address and
// the folder of the GitHub runners do not match.
export const homeFolder = new RegExp([
  // macOS
  String.raw`\/Users\\*\/(?<!https?:(?:\\*\/){2}[\w.:/%~\\-]*)[\p{L}\p{N}_]`,
  // Linux
  String.raw`(?<![\p{L}\p{N}_.\\-])\\*\/home\\*\/${notRunner}[\p{L}\p{N}_]`,
  // Windows with backslashes
  String.raw`[A-Za-z]:\\+[Uu]sers\\+[\p{L}\p{N}_]`,
  // Windows also with slashes or encoded. A drive is one letter, so the scheme of a web address is none; the
  // letter of an escape such as %2F or \n before the drive does not count.
  String.raw`(?<!(?<![\\%][\dA-Fa-f]?)[A-Za-z])[A-Za-z](?::|%3[Aa])${driveSeparators}[Uu]sers${driveSeparators}${encodedName}`,
  // A drive of Windows in the Windows Subsystem for Linux, also in lower case
  String.raw`\/mnt\/[a-z]\/users\/[\p{L}\p{N}_]`,
  // Relative, out of the current folder, also encoded. The letter of an escape before the dots does not count.
  String.raw`(?<!(?<![\\%][\dA-Fa-f]?)[\p{L}\p{N}_.])\.\.${relativeSeparator}(?:Users|home)${relativeSeparator}${notRunner}${encodedName}`,
  // Encoded as in a web address, but not as a part of one. The search back for the address comes last, because
  // it takes quadratic time when it runs at every separator of a long line.
  String.raw`%2[Ff]Users%2[Ff](?<!https?(?::|%3[Aa])(?:%2[Ff]|\\*\/){2}[\w.:/%~\\-]*)${encodedName}`,
  String.raw`(?<!(?<!%[\dA-Fa-f]?)[\p{L}\p{N}_.\\-])%2[Ff]home%2[Ff]${notRunner}${encodedName}`,
  // With dashes, as Claude Code names the folder of a project, also in the Windows Subsystem for Linux
  String.raw`(?<![\p{L}\p{N}_}&])-Users-[\p{L}\p{N}_]`,
  String.raw`(?<![\p{L}\p{N}_}&])-mnt-[a-z]-[Uu]sers-[\p{L}\p{N}_]`,
  String.raw`(?<![\p{L}\p{N}_}&-])-home-(?!runner-)[\p{L}\p{N}_]`,
].join("|"), "u")

function textPlaces(label, text) {
  return text.split("\n").flatMap((line, index) => homeFolder.test(line) ? [`${label}, line ${index + 1}`] : [])
}

function isWrittenText(value) {
  return typeof value === "object" && value !== null &&
    (typeof value.body === "string" || value.body === null) &&
    (value.title === undefined || typeof value.title === "string")
}

function eventPlaces(file) {
  const event = JSON.parse(readFileSync(file, "utf8"))
  // The first one is the new text; the issue of a comment and the pull request of a review are older.
  const written = event?.comment ?? event?.review ?? event?.issue
  if (!isWrittenText(written)) throw new Error("the event has no text of a comment, a review or an issue")
  return [...textPlaces("the title", written.title ?? ""), ...textPlaces("the text", written.body ?? "")]
}

function check([command, ...files]) {
  if (command === "text" && files.length > 0) {
    return files.flatMap((path, index) => textPlaces(`text ${index + 1}`, readFileSync(path, "utf8")))
  }
  if (command === "event" && files.length === 1) return eventPlaces(files[0])
  throw new Error("usage: node .github/scripts/home-folder.mjs <text <file>... | event <file>>")
}

if (import.meta.main) {
  try {
    const places = check(process.argv.slice(2))
    if (places.length > 0) {
      // The log of a workflow is public, so it names the place and never the path.
      for (const place of places) console.error(`home folder in ${place}`)
      console.error("Name the folder by its role. A text that is public already also needs its earlier versions removed.")
      // Node ends with 1 when it cannot run a script, so a finding has a status of its own.
      process.exitCode = 3
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error(homeFolder.test(message) ? "the check could not run, and its error names a home folder" : message)
    process.exitCode = 1
  }
}
