# Security Policy

## Reporting a vulnerability
Please do not open a public issue for security problems. Use GitHub's private vulnerability reporting
("Security" tab -> "Report a vulnerability") on this repository, or contact the maintainer through their GitHub profile.
Include the affected file/route, steps to reproduce and the impact. We aim to acknowledge reports within 7 days.

## Scope and hardening notes
- The Express server (`server.ts`) runs local Python engines. All child processes must be started with
  `execFile`/`spawn` and an argument array — never `exec` with a string built from request data.
  User-supplied numbers are parsed and clamped before use, and each child process has a timeout.
- The server binds to `0.0.0.0` by default; do not expose it to untrusted networks without a reverse proxy and authentication.
- Never commit API keys; use `.env` (see `.env.example`). Generated receipts must not contain local home-directory paths
  (use `<LOCAL_HOST_WORKSPACE>`).
- `python3 python_engine/neptune_cli.py test-all` exits non-zero if any module fails, so it can gate CI.

## Fixed
- 2026-11-26: shell command injection in `POST /api/toe/tri-sync` (`server/routes/toe.ts`, `cycles` interpolated into
  `exec`). Fixed with `execFile`, integer clamping to [1, 100] and a 30 s timeout. Remaining fixed-string `exec` calls in
  `server.ts` were also converted to `execFile`.
