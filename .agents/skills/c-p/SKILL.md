---
name: c-p
description: >-
  Commit local changes and push them to the remote repository. Use this skill
  when the user invokes "c-p" or asks to commit and push.
---

# Commit and Push (`c-p`)

Stage, commit, and push local repository changes to the remote branch.

## Steps

1. **Inspect repository state**
   - Run `git status` and `git diff` (plus `git diff --staged` if anything is already staged) to review all modified and untracked files.
   - Check `git log -n 5 --oneline` to match the repository's commit message style.

2. **Check for sensitive or unwanted files**
   - Ensure no secrets, credentials, or local config files (e.g. `deploy.env.local`, `.env*`, SSH keys) are about to be committed.
   - If there are no local changes to commit, skip staging and committing, and check whether local commits are ahead of the remote branch before pushing.

3. **Stage and commit**
   - Stage the intended changes (e.g. `git add -A`, or stage specific files if unrelated files should remain unstaged).
   - Commit with a concise, descriptive message summarizing the changes (or use a commit message explicitly provided by the user):
     ```sh
     git commit -m "<concise summary of changes>"
     ```

4. **Push to remote**
   - Push the current branch to its tracked remote:
     ```sh
     git push
     ```
   - If the branch has no upstream yet, set it with `git push -u origin <current-branch>`.
   - If `git push` fails due to remote changes or auth/network issues, do not force-push; report the error clearly to the user.

5. **Verify and report**
   - Confirm with `git status` that the working tree and branch state are as expected.
   - Report the commit hash, commit message, and pushed branch to the user.
