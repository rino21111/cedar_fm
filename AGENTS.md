# Cedar FM

## Parallel development

Several conversations may be working on this repository at the same time.
Keep each task's branch, working files, preview, test saves and build outputs
independent. Check the current directory, branch and working tree before editing.

1. Fetch the latest GitHub `main` and check `gh-pages` for any unpublished
   differences. Inspect `git worktree list` and the remote branches. A local
   checkout can be older than the published game.
2. Use a dedicated branch and worktree per effort. For a new task, choose an
   unused name and directory. For example, from a clone of this repository

   ```sh
   git fetch origin main:refs/remotes/origin/main
   git worktree add --no-track -b codex/topic ../cedar-topic/cedar_fm origin/main
   ```

   An independent clone in its own directory works too. For continuing work,
   resume the assigned branch and preserve its changes. Leave other sessions'
   checkouts, branches, stashes, files and running processes alone.
3. Keep edits focused on the assigned feature. Review concurrent changes to
   shared files such as `index.html`, `js/game.js` and `js/scenes.js`. Preserve
   script order, cache versions, room art, save compatibility and other work.
   Stage only the intended files and inspect the staged diff.
4. Run previews from the task's own checkout on an unused port. Use a separate
   browser profile or disposable browser context and test saves. Leave player
   saves and other sessions' previews intact. `python3 build.py` writes
   `Cedar-FM.html` and `Cedar-FM-source.zip` to the **parent** of the checkout.
   Give each worktree its own parent and use a complete asset checkout for builds.

## Activity design and tuning

For activity work, start with the [design guide](docs/activity-design.md)
and skim the relevant [lessons from play](docs/activity-lessons.md).
Identify the decision or small pleasure worth preserving, the behavior
that should stay easy and one way to tell in play if the change helped.
Use the [playtest checklist](docs/activity-design.md#playtest-checklist)
alongside the checks below. Keep the examples current when play changes
a design decision.

## Checks

- Run `node --test tests/*.cjs` with the matching `docs/trials` fixtures and
  `git diff --check`. For gameplay changes, play the affected path, leave,
  return and reload a save. Check desktop and mobile controls where relevant.
- For visual changes, follow [the art guide](docs/art-bible.md). Compare
  Original and Refined in motion via `art-trials.html`, including lighting
  changes and object interactions. Keep both styles and existing saves working.

## Integration and publishing

- Push work to the task branch on GitHub. Keep branch-only work there until
  integration. Coordinate a single publisher for each release.
- Before releasing, fetch both shared branches again. Integrate the latest
  `origin/main` into the task branch. Check for commits unique to `gh-pages`
  and preserve them. Resolve overlapping changes by reviewing both versions.
  If intent is unclear, leave the conflicting change for coordination.
- Review the combined diff and retest the integrated game. For a completed
  game update, fast-forward `main` and `gh-pages` to the same tested commit.
  Verify the expected remote tips before updating them. Never force-push.
  If a tip moves or an update fails, fetch again, reconcile and retest.
- Confirm the GitHub Pages deployment succeeded for that commit and verify
  the changed behavior at [the live game](https://rino21111.github.io/cedar_fm/).
  Report the branch, commit, checks and any remaining deployment gap.
