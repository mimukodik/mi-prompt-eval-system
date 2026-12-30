# mi-prompt-eval-system

A system that measures how well a prompt, a skill or another instruction for an AI agent works: it runs the variants, scores the results and reports the difference. It is written in [Blood](https://blood-lang.org).

The project is at its start. The repository holds the scaffold, and the open [issues](https://github.com/mimukodik/mi-prompt-eval-system/issues) describe what is being built.

## Run it

You need Blood 0.0.28. In the root of the repository:

```sh
blood check
blood lint .
blood test
blood run
```

`blood run` prints `hello from mi_prompt_eval_system`.

## Contributing

- [CONTRIBUTING.md](CONTRIBUTING.md): how an issue and a pull request are accepted.
- [AI_POLICY.md](AI_POLICY.md): the rules for contributions made with AI.
- [SECURITY.md](SECURITY.md): how to report a security problem.

## Licence

[MIT](LICENSE)
