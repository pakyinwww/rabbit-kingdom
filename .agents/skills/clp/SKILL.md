---
name: clp
description: >-
  Pull all remote updates first, commit and push local changes, then deploy by
  running scripts/deploy.sh on macOS/Linux or scripts/deploy.ps1 on Windows
  based on the current environment. Use this skill when the user invokes "clp"
  or asks to commit, push, and deploy.
---

# Commit, Push, and Deploy (`clp`)

Pull all remote updates, commit local changes, push to the remote branch, and deploy to the VPS using the appropriate script for the current OS/shell environment.

## Steps

1. **Pull all, commit, and push**
   - Run `git pull --all` first to fetch all remotes and integrate upstream changes into the current branch.
   - If `git pull --all` fails (for example, due to merge conflicts, uncommitted local changes conflicting with upstream, or auth/network issues), stop and report the error—do not proceed to committing or deploying.
   - Inspect `git status`, `git diff`, `git diff --staged`, and `git log -n 5 --oneline`.
   - Ensure no secrets or local-only files (such as `deploy.env.local`, `.env*`, or credentials) will be committed.
   - If there are uncommitted changes, stage them and commit with a clear, concise commit message (matching the repo's style or using a message provided by the user) with `[skip ci]` appended at the end of the commit message (for example, `feat: update homepage [skip ci]`).
   - Push the current branch to its upstream remote (`git push`, or `git push -u origin <current-branch>` if no upstream is set).
   - If committing or pushing fails, stop and report the error—do not proceed to deployment with a failed push.

2. **Run the environment-appropriate deploy script**
   - Select the deploy script based on the current operating system and shell:
     - **macOS / Linux (POSIX shell: zsh, bash, sh)**:
       ```sh
       ./scripts/deploy.sh
       ```
       (If the file lacks execute permission, run `sh ./scripts/deploy.sh`.)
     - **Windows (PowerShell)**:
       ```powershell
       .\scripts\deploy.ps1
       ```
       (If PowerShell execution policy blocks direct execution, run `powershell -ExecutionPolicy Bypass -File .\scripts\deploy.ps1` or `pwsh -File .\scripts\deploy.ps1`.)
   - Both scripts automatically load VPS settings from the gitignored `deploy.env.local` in the repository root (or `VPS_*` environment variables), run `npm run build`, package `dist/`, upload via `scp`, and sync remotely via `ssh`.
   - Forward any deployment flags requested by the user using the syntax of the selected script:
     - `deploy.sh`: `--host`, `--user`, `--target-dir`, `--port`, `--key-path`, `--skip-build`
     - `deploy.ps1`: `-VpsHost`, `-VpsUser`, `-TargetDir`, `-Port`, `-KeyPath`, `-SkipBuild`

3. **Verify and report**
   - Confirm the deploy script exits with code `0` and prints `Deploy complete!`.
   - If deployment fails (for example, missing `deploy.env.local` / VPS config, build error, or SSH/network error), report the exact failure to the user.
   - Summarize the commit hash, pushed branch, deploy script executed, and deployment result.
