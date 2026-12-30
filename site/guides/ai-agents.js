export default {
  slug: 'ai-agents', title: 'AI agents', lead: 'How to give a coding agent the kit’s rules, props and code.', also: 'llm, llms.txt, markdown, skill, agents.md, prompt, copilot, cursor',
  sections: [
    { id: 'text', title: 'Pages as text', sub: 'Every page apart from the homepage is also a Markdown file, at its own address.', parts: [
      { code: '# One component\nhttps://crumbui.dev/button.md\n\n# The tokens\nhttps://crumbui.dev/tokens.md', lang: 'shell', name: 'Addresses of pages as text', note: 'A component’s file has when to use it, its props, and the code for React and HTML. The Copy page for AI button at the top of a page copies the same text.' },
    ] },
    { id: 'list', title: 'List of pages', sub: 'One file with every page, what it’s for and its address. An agent can read it first, then open only the pages it needs.', parts: [
      { code: 'https://crumbui.dev/llms.txt', lang: 'shell', name: 'Address of the list' },
    ] },
    { id: 'rules', title: 'Rules for your project', sub: 'Put this in the file your agent reads, such as `AGENTS.md`.', parts: [
      { code: '## UI\n\n- Use a component from crumbui before making a new one. The list is at https://crumbui.dev/llms.txt\n- Read a component\'s page before using it, such as https://crumbui.dev/button.md\n- Change how a component looks with its props, not with your own CSS.\n- For colours, spaces and corners, use the tokens at https://crumbui.dev/tokens.md\n- Import crumbui/tokens.css once, before the project\'s own styles.\n- With Next.js, a file that passes a function to a component, such as action, needs "use client".\n- Put fields on a Card or in a Dialog, not straight on the page.\n- Every field needs a label, and an icon-only Button needs an aria-label.', lang: 'text', name: 'Rules for your project' },
    ] },
    { id: 'skill', title: 'Skill', sub: 'Not made yet. It will add the whole kit to an agent with one command.', parts: [] },
  ],
};
