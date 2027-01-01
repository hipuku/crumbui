# Contributing

Pull requests aren't open yet. They will be soon, and this page will say how. Until then, only people who maintain the kit can make one.

Issues are open, and they help.

## Report a bug

[Open a bug report](https://github.com/hipuku/crumbui/issues/new?template=bug.yml). It helps to have:

- The component, and the props or HTML you used
- What you expected, and what happened
- The browser and its version
- The smallest example that shows it

Accessibility problems are bugs. Say which screen reader, keyboard or setting you use.

## Suggest something

[Open an idea](https://github.com/hipuku/crumbui/issues/new?template=idea.yml). Start with what you're trying to make and what gets in the way. A screenshot of your own screen says a lot.

The kit holds common components that many apps need. An idea that only fits one app may be better as your own component, built with the kit's tokens.

## Report a security problem

Don't open an issue. [SECURITY.md](SECURITY.md) says what to do.

## What happens next

One person looks after the kit, so a reply can take a week or more. An issue is closed when it's fixed and released, or with a reason if it won't be done.

Be kind and keep to the subject. Comments that attack people are removed.

## Your own copy

The licence is [MIT](LICENSE), so you can copy the kit and change it. The [README](README.md#work-on-the-kit) says how to run it.

## For maintainers

1. Make a branch from `main`, with one change in it.
2. Make the change. [AGENTS.md](AGENTS.md) has the rules, for people too.
3. If it changes anything in `src`, run `npm run change`, and say in one line what's different.
4. Run `npm test`.
5. Open a pull request. It can be merged when the checks pass and every comment is settled.

[RELEASING.md](RELEASING.md) says how changes get to npm.
