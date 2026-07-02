# /review-ca-react

Review and refactor React code for Clean Architecture compliance.

## Usage

/review-ca-react [path] [options]

## Arguments

| Argument          | Description                                                  |
| ----------------- | ------------------------------------------------------------ |
| `[path]`          | File, directory, or module to analyze (default: branch diff) |
| `--codebase`      | Full codebase architecture audit                             |
| `--branch [name]` | Diff against branch (default: main)                          |
| `--uncommitted`   | Uncommitted changes only                                     |
| `--staged`        | Staged changes only                                          |
| `--check <list>`  | Filter: layers, patterns, naming, react-query, di            |
| `--refactor`      | Apply fixes after review (interactive)                       |
| `--dry-run`       | Show refactor plan without applying                          |

## Behavior

1. Resolve scope (path > flags > branch diff)
2. Invoke `ca-react` agent
3. Agent reviews → reports violations
4. If `--refactor`: present plan → confirm → apply → verify

## Agent

Invokes `ca-react` agent.
