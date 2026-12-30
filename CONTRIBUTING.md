# Contributing

These rules are for everyone who is not a member of the organization mimukodik, also with write access. Members and their agents work under [AGENTS.md](AGENTS.md).

```mermaid
flowchart TD
  A["You open an issue with its form"] --> B{"Does the proof hold, and does the maintainer want the change?"}
  B -- no --> C["The issue is not accepted"]
  B -- yes --> D["The maintainer adds the label accepted"]
  D --> E["You open one pull request for it"]
  E --> F["The maintainer lets the CI run on GitHub and reviews"]
  F --> G{"All checks green, and the review passed?"}
  G -- no --> H["You correct the pull request"]
  H --> F
  G -- yes --> I["The maintainer merges"]
```

## Issues

- Anybody may [open an issue](https://github.com/mimukodik/mi-prompt-eval-system/issues/new/choose).
- An issue is accepted only with a proof, derived step by step, whoever reports it. The forms say what the proof has to show.
- A security problem is reported like every other bug: see [SECURITY.md](SECURITY.md).

## Pull requests

- Only for an issue with the label `accepted`, and only one open at a time.
- [AGENTS.md](AGENTS.md) has the commands for checking and testing.
- A fix comes with a test that fails without it.
- Test what you changed before you push. The whole CI runs only on GitHub Actions: never for a draft, and for a fork it can wait until the maintainer lets it run.
- The title has the form `<type>(<scope>): <subject>`, for example `fix(cli): keep the exit code (#123)` with the number of the issue.
- AI is allowed under the [AI policy](AI_POLICY.md).

The maintainer decides what is accepted and merged. The licence is [MIT](LICENSE), and what you contribute is published under it.
