# Security

## Report a problem

[Report it privately on GitHub](https://github.com/hipuku/crumbui/security/advisories/new). Please don't open an issue, because everyone can read those.

Say what someone could do with it, and the steps to show it. One person looks after the kit. Expect a first reply within a week.

## Which versions get fixes

The latest one. Fixes come out as a new version, not as changes to older ones.

## What counts

The kit is styles, scripts and React components that run in the browser. It has no server, collects nothing and sends nothing. What could go wrong:

- A component puts text it was given on the page as HTML or as a script
- The package on npm doesn't match the code in this repository
- One of the tools that builds the package is compromised

Your app decides what it passes to a component. Check addresses and HTML from other people before you use them.

## How releases are protected

- After the first version, npm takes releases from this repository's Release workflow, without a stored password
- The workflow runs every test before it publishes
- The package has no dependencies of its own. It only asks for React
