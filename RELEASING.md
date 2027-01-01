# Releasing

Every change that reaches people comes with a one-line note. The notes decide the version number and fill in `CHANGELOG.md`. The website's Changelog page is made from that file. [Changesets](https://changesets.dev) does the work.

## How a change gets to npm

1. **Add a note to your pull request.** Run `npm run change`, pick the kind of change and write one line.
2. **Merge it.** The Release workflow opens a pull request called "Release the next version". It collects every note so far, and updates itself when more arrive.
3. **Read that pull request.** It shows the new version number and what the changelog will say. GitHub doesn't start its checks by itself, so select **Approve workflows to run**.
4. **Merge it when you want to release.** The workflow runs every test again, publishes to npm, and adds the version to GitHub's releases.

Nothing reaches npm until someone merges that pull request.

## Which number to pick

| Kind | When | Examples |
|---|---|---|
| `patch` | Something is fixed, and nothing has to change in an app | A wrong colour in dark mode, a key that did nothing |
| `minor` | Something is new | A component, a prop, a token |
| `major` | An app may have to change | A prop or token is renamed or removed, a default is different |

A new look counts too. If a component's size or colour changes enough to move things in someone's app, it's at least a `minor`.

**Before 1.0.0:** a change that breaks something is a `minor`, because `major` would make it 1.0.0. Start its note with "Breaking:", and say what to change.

If people who use the kit won't notice a change in `src`, run `npx changeset add --empty`. Changes outside `src`, such as the website, don't need a note.

## The first version

npm only lets a workflow publish a package that already exists. So 0.1.0 goes out by hand, once.

1. On npm, make an account and turn on two-step sign-in.
2. On an up-to-date `main`, run `npm login`, then `npm publish`. It runs every test first.
3. On npm, open the package's settings and add a trusted publisher:

   | Field | Value |
   |---|---|
   | Publisher | GitHub Actions |
   | Organization or user | `hipuku` |
   | Repository | `crumbui` |
   | Workflow filename | `release.yml` |
   | Environment | Leave it empty |
   | Allowed action | Publish |

4. On GitHub, under **Settings > Actions > General**, turn on **Allow GitHub Actions to create and approve pull requests**.
5. On GitHub, under **Settings > Secrets and variables > Actions > Variables**, add `RELEASES` with the value `on`. Until then, the Release workflow does nothing.

## Rules for `main`

[`.github/rulesets/main.json`](.github/rulesets/main.json) holds them:

- Changes only come in through a pull request, and each one becomes a single commit
- The checks called Tests and Change note have to pass, on top of the latest `main`
- Every review comment has to be settled
- Nobody can delete `main` or rewrite its history. That includes the owner

To turn them on, go to **Settings > Rules > Rulesets > New ruleset > Import a ruleset** and pick the file. On GitHub's free plan, this only works once the repository is public. GitHub doesn't read the file by itself, so import it again after changing it.

## When something goes wrong

- **The workflow fails before it publishes.** Nothing went out. Fix it in a new pull request, or run the workflow again.
- **A bad version is on npm.** A version can't be replaced. Release a fix as the next patch, then warn people: `npm deprecate crumbui@0.2.0 "Use 0.2.1"`.
