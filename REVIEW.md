# Review

What a review of a pull request in this repository looks for.

- Important: a wrong result that looks right. This covers a measurement, a score or a report that is false without an error, and a failure that is swallowed.
- Important: a change of behaviour without a test that fails without it.
- Important: a secret, personal data or the path of a home folder in a file, a log or a report.
- Important: a workflow that gives a job more rights than it needs, puts the text of an outsider into a shell command, or uses an action without its full commit SHA.
- Important: a change that breaks a rule of [AGENTS.md](AGENTS.md) or [CONTRIBUTING.md](CONTRIBUTING.md). Quote the rule.
- Every finding names the file and the line, and says how the problem shows.
- What `blood check`, `blood lint` and the other checks of the CI already report is not repeated.
- Report at most five nits.
