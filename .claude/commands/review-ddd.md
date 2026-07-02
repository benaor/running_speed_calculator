# /review-ddd

Review and refactor TypeScript code for Domain-Driven Design compliance.

## Usage

/review-ddd [path] [options]

## Arguments

| Argument          | Description                                                   |
| ----------------- | ------------------------------------------------------------- |
| `[path]`          | File, directory, or feature to analyze (default: branch diff) |
| `--codebase`      | Full codebase DDD architecture audit                          |
| `--branch [name]` | Diff against branch (default: main)                           |
| `--uncommitted`   | Uncommitted changes only                                      |
| `--staged`        | Staged changes only                                           |
| `--check <list>`  | Filter: aggregates, entities, value-objects, services, boundaries, events |
| `--refactor`      | Apply fixes after review (interactive)                        |
| `--dry-run`       | Show refactor plan without applying                           |

## Behavior

1. Resolve scope (path > flags > branch diff)
2. Invoke `ddd` agent
3. Agent reviews → reports violations
4. If `--refactor`: present plan → confirm → apply → verify

## Agent

Invokes `ddd` agent.
