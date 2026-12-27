// Writes the pages of the GitHub wiki from the lesson data. Run: npm run wiki  (or: node tools/wiki.mjs <folder>)
// .github/workflows/wiki.yml runs it after each change to main and publishes the result, so edit the wiki's text here.
import fs from 'node:fs';
import path from 'node:path';
import { S, L, C, G, F, P, D, E, W } from '../tests/load.mjs';
const out = path.resolve(process.argv[2] || 'wiki');
const SITE = 'https://joshspsuedonym.github.io/openmanifesto/', REPO = 'https://github.com/joshspsuedonym/openmanifesto';
fs.mkdirSync(out, { recursive: true });
const pages = {}, write = (name, text) => { pages[name] = text.trim() + '\n'; };
const file = f => `[\`${f}\`](${REPO}/blob/main/${f})`;
const lesson = id => L.find(l => l.id === id), courseOf = l => C.find(c => c.u.some(u => u.l.includes(l)));
const link = l => `[${l.t}](${SITE}#lesson/${l.id})`;
const slug = t => t.replace(/ /g, '-');
const stop = t => /[.?!]$/.test(t) ? t : t + '.';
const count = c => c.u.reduce((n, u) => n + u.l.length, 0);
const questions = L.flatMap(l => l.s).filter(s => s.k !== 'card' && s.k !== 'quote').length;

write('Home', `
Short lessons on Marxism, anarchism, accelerationism and the wider left. OpenManifesto runs in your browser, needs no account and works offline.

**[Open OpenManifesto](${SITE})**

> [!WARNING]
> The lessons, the guide and the code were written with an AI model (Claude), and so was this wiki. No scholar has reviewed them, so mistakes and unfair summaries are likely. Read the linked originals before relying on anything here.

## For readers

- [[Using OpenManifesto]]: lessons, scores, reviews, backups and working offline.
- [[Courses]]: all ${C.length} courses and ${L.length} lessons, each with a link.
- [[Learning paths]]: ${P.length} short routes, if you don't know where to start.
- [[Debates]]: ${D.length} questions, each answered from four sides.
- [[Guide to the ideas]]: ${G.length} traditions in ${Object.keys(F).length} families.
- [[Questions and answers]]: who wrote this, whether it takes a side, and what you may reuse.

## For contributors

- [[Contributing]]: how to report a mistake or send a change.
- [[Writing lessons]]: the lesson format, the writing rules and how to add a course.
- [[Quotations and sources]]: how every quotation is checked.
- [[How the code works]]: the files, saved progress and the offline copy.
- [[Tests]]: what each test checks and how to run it.

## At a glance

| | |
|---|---|
| Courses | ${C.length} |
| Lessons | ${L.length} |
| Questions | ${questions.toLocaleString('en')} |
| Sources quoted | ${Object.keys(S).length} |
| Traditions in the guide | ${G.length} |
| Timeline events | ${E.length} |
| Glossary words | ${W.length} |
`);

write('Using-OpenManifesto', `
Open **${SITE}**, choose a course and start. Nothing is locked, so you can take lessons in any order.

## Lessons

A lesson is a short run of cards, quotations and questions. There are three kinds of question: choose one of three answers, match four pairs, or put things in order.

- If you get a question wrong, it comes back before the lesson ends.
- Only your first try counts towards your score.
- Words with a dotted line are in the glossary. Choose one to see what it means.
- Every quotation links to the full text it came from.

## Checkpoints, mistakes and reviews

- **Checkpoint:** each unit ends with one. It asks up to three questions from each lesson in the unit.
- **Mistakes:** questions you got wrong wait in a practice list. To clear one, get it right on your first try in a later session.
- **Review:** questions from finished lessons come back after 1 day. Each time you get one right when it is due, the gap grows: 3, 7, 16, 35 and then 90 days. A wrong answer starts it again at 1 day.

## XP, the daily goal and streaks

You get 1 XP for each question you answer right first time. Finishing a lesson, a review or a practice session adds 5 XP, and finishing a checkpoint adds 10. The daily goal is 20 XP. Your streak counts the days in a row on which you earned any XP.

## Finding your way

| Page | What it has |
|---|---|
| [Learn](${SITE}#learn) | The course you are on, your goal, streak, reviews and mistakes |
| [Learning paths](${SITE}#paths) | Short routes through lessons from different courses |
| [Debates](${SITE}#debates) | One question, four answers |
| [Guide](${SITE}#guide) | Traditions in brief, and a search that also finds lessons |
| [Timeline](${SITE}#timeline) | ${E.length} dated events, each linked to a lesson |
| [Glossary](${SITE}#words) | ${W.length} words in plain English |
| [Sources](${SITE}#sources) | Every quotation, with a link to the full text |

Each lesson has its own address. Choose “Copy lesson link” inside a lesson to share it.

## Your progress

Progress is kept in your browser and sent nowhere. That means it does not follow you to another browser or device, and clearing your browser’s data for the site deletes it.

To move or protect it, open the [Sources](${SITE}#sources) page and choose **Save a backup** at the bottom. Choose **Load a backup** in the other browser. Loading a backup replaces the progress already there.

## Offline

After your first visit, the whole app works without a connection. Links to the original texts still need one. When a new version comes out, you may need to reload once or twice to see it.

You can also download the repository and open \`index.html\` in a browser. There is nothing to build or install.
`);

write('Courses', `
There are ${C.length} courses with ${L.length} lessons. [[Foundations]] is the shortest and needs no background. After that, take them in any order.

| Course | About | Lessons |
|---|---|---|
${C.map(c => `| [[${c.t}]] | ${c.d} | ${count(c)} |`).join('\n')}

Not sure where to begin? Try one of the [[Learning paths]].
`);
for (const c of C) write(slug(c.t), `
${stop(c.d)} This course has ${count(c)} lessons in ${c.u.length} units, and each unit ends with a checkpoint.

${c.u.map((u, i) => `## ${i + 1}. ${u.t}\n\n${stop(u.d)}\n\n${u.l.map(l => `- ${link(l)}: ${l.d}`).join('\n')}`).join('\n\n')}

---

Back to [[Courses]]
`);

write('Learning-paths', `
Learning paths are short routes through lessons from any course. Lessons you have already done count.

${P.map(p => `## ${p.t}\n\n${p.d} [Open this path](${SITE}#paths/${p.id})\n\n${p.l.map((id, i) => `${i + 1}. ${link(lesson(id))} (${courseOf(lesson(id)).t})`).join('\n')}`).join('\n\n')}
`);

write('Debates', `
Each debate asks one question and gives four answers. Every case is put as a supporter would put it, and then meets the hardest question for that side. The cases are in our own words. They are not quotations.

${D.map(d => `## ${d.q}\n\n${d.d}\n\n**Who answers:** ${d.v.map((v, i) => i ? v[0][0].toLowerCase() + v[0].slice(1) : v[0]).join(', ')}.\n\n**Where they really differ:** ${d.s}\n\n[Read this debate](${SITE}#debates/${d.id})`).join('\n\n')}
`);

write('Guide-to-the-ideas', `
${G.length} traditions in ${Object.keys(F).length} families. Dates show roughly when each took shape. A few entries, such as right and militant accelerationism, are not left-wing. They are here because they share a name with ideas that are.

The [guide in the app](${SITE}#guide) can be searched.

${Object.entries(F).map(([k, f]) => `## ${f[0]}\n\n| Tradition | When | What it holds | Start with | Lessons |\n|---|---|---|---|---|\n${G.filter(g => g[0] === k).map(g => `| **${g[1]}** | ${g[2]} | ${g[3]} | ${g[4]} | ${g[5] ? g[5].split(' ').map(id => link(lesson(id))).join(', ') : 'None yet'} |`).join('\n')}`).join('\n\n')}
`);

write('Questions-and-answers', `
## Who wrote this?

The lessons, the guide, the code and this wiki were written with an AI model (Claude). No scholar has reviewed them. Treat them as a way in, and check anything important against the linked originals.

## Does it take a side?

It is about the left, so left-wing ideas get most of the space. The rule for writers is to describe each idea as its supporters would, then give the strongest objection. Lessons cover the record of communist states, including terror, famine and censorship. The path “When it went wrong” collects many of those lessons: see [[Learning paths]].

## Why does it cover violent movements?

Some of them matter to the history, and some share a name with other ideas. The lessons name violence plainly, whoever did it. They describe violent movements without giving their slogans, links or instructions.

## Are the quotations real?

Each one is checked by a program against the text it links to, word for word. See [[Quotations and sources]]. That check cannot tell whether a quotation was chosen fairly or explained well.

## Does it track me?

No. There is no account, and the app sends no requests to other sites. Progress stays in your browser. The site is hosted on GitHub Pages, so GitHub handles the visit as it does for any site there.

## I lost my progress. Can I get it back?

Only from a backup you saved earlier. See “Your progress” in [[Using OpenManifesto]].

## I found a mistake. What do I do?

Choose “Report a mistake” inside the lesson. It opens a GitHub form with the lesson and step filled in. You need a GitHub account.

## Can I reuse the lessons?

Yes, for non-commercial use, if you credit OpenManifesto and share your changes under the same licence.

| Part | Licence |
|---|---|
| Lessons, guide, paths, debates, timeline and glossary | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), in ${file('LICENSE-LESSONS')} |
| Code, CSS, icons and tests | MIT, in ${file('LICENSE')} |
| Quotations | They belong to their authors and translators |
| The Rubik font | SIL Open Font License, in ${file('fonts/OFL.txt')} |
`);

write('Contributing', `
## Report a mistake

The easiest way is “Report a mistake” inside a lesson. You can also [open the form yourself](${REPO}/issues/new?template=mistake.yml). Say what is wrong, what it should say instead, and where we can check it.

## Send a change

1. Look at the [open pull requests](${REPO}/pulls). If one already changes the same file, say so in yours.
2. Make a branch. Never push to \`main\`.
3. Keep to one subject, such as one course, one bug or one tool.
4. Follow [[Writing lessons]] if you change lesson text.
5. Change \`V\` in ${file('sw.js')} if you changed a file that it lists. Otherwise visitors keep the old copy.
6. Update the counts in ${file('README.md')} if you added or removed anything it counts. \`npm test\` prints the current numbers.
7. Run the [[Tests]].
8. Open a pull request. Say what changed, how you checked it and what you could not check. Sammy merges.

## Things that break people’s progress

Saved progress uses lesson ids and the position of each question in its lesson. Renaming a lesson id, or moving its questions, clears people’s scores and reviews for it. Do it only when you must, and give the reason in the pull request.

## Change this wiki

The wiki is written by ${file('tools/wiki.mjs')} and published again after each change to \`main\` that affects it. Edit that file, not the wiki, because edits made on these pages are overwritten.

## AI tools

Several people and AI tools (Claude Code, Cursor and Codex) work on this repository. They all follow ${file('AGENTS.md')}. If this wiki and that file disagree, that file is right.
`);

write('Writing-lessons', `
## The writing rules

- **Quote only what can be confirmed.** Never quote from memory. See [[Quotations and sources]].
- **Be fair, then be hard.** Describe each idea as its supporters would, then give the strongest objection. Say so when a claim is disputed.
- **Name violence plainly,** whoever did it. Describe violent movements without giving them slogans, links or instructions.
- **Use plain, short sentences.** Explain a term the first time it appears.

## The shape of a lesson

\`\`\`js
{ id: 'class', t: 'Owners and workers', d: 'What Marxists mean by class', s: [
  { k: 'card', h: 'Heading', p: ['First paragraph.', 'Second paragraph.'] },
  { k: 'quote', s: 'man1', q: 'The exact words', n: 'A note that explains them.' },
  { k: 'mc', q: 'A question?', o: ['Right answer', 'Wrong', 'Wrong'], w: 'Why it is right.' },
] }
\`\`\`

\`id\` is the lesson’s permanent name, \`t\` its title, \`d\` a short description and \`s\` its steps.

| Step | What it is | Fields |
|---|---|---|
| \`card\` | Something to read | \`h\` heading, \`p\` list of paragraphs, 75 words at most in all |
| \`quote\` | A quotation | \`s\` source id, \`q\` the exact words, \`n\` a note |
| \`mc\` | Choose one of three | \`q\` question, \`o\` three answers with the right one first, \`w\` why |
| \`match\` | Match four pairs | \`q\` question, \`p\` four \`[left, right]\` pairs |
| \`order\` | Put in order | \`q\` question, \`o\` three or more items in the right order, \`w\` why |

The app shuffles the answers. Try not to make the right answer clearly the longest, because readers notice. \`npm test\` prints a note when a course does it too often.

A lesson id must be new, and it must not be the start of another lesson’s id.

## Add a course

1. Make a file in \`js/\` with the course’s sources and units. ${file('js/marx.js')} is a good model. Each unit needs a title, a description and exactly 4 lessons.
2. Add the course to ${file('js/courses.js')}, with its id, title, description and colours.
3. Load the file in ${file('index.html')}, before \`js/courses.js\`.
4. List the file in ${file('sw.js')} and change \`V\` there.
5. Update the counts in ${file('README.md')} and add the file to the table in ${file('AGENTS.md')}.

## The other pages

| File | What to know |
|---|---|
| ${file('js/guide.js')} | Each entry has a family, name, date, summary, starting points and lesson ids. |
| ${file('js/paths.js')} | A path needs at least 5 lessons. |
| ${file('js/debates.js')} | A debate needs 4 voices. Each case is 60 words at most and is followed by a hard question. Never present a case as a quotation. |
| ${file('js/timeline.js')} | Events go in date order. The year must appear in the lesson the event links to. |
| ${file('js/words.js')} | Words go in alphabetical order. Each links to a lesson and lists the forms that can be opened inside lessons. |
`);

write('Quotations-and-sources', `
Every quotation in the lessons has a source with a link, and a program checks that the words are really there. The [Sources page](${SITE}#sources) lists them all.

## How the check works

\`npm run quotes\` downloads each source and looks for every quotation in it. Curly and straight quotation marks count as the same, and so do different amounts of space. Everything else must match word for word. For Project Gutenberg books it reads the plain text edition.

It loads many outside sites, so it does not run on pull requests. GitHub runs it every Monday, and it can be started by hand from the [Actions tab](${REPO}/actions/workflows/sources.yml).

## When it finds a problem

It opens an issue called “Weekly source check found problems”, or adds a comment if that issue is still open.

| Message | What it means | What to do |
|---|---|---|
| \`NOT FOUND\` | The words are not in the source as written | Fix the quotation or the link |
| \`COULD NOT FETCH\` | The site did not answer, moved, or asked for a browser check | Open the link by hand before changing anything |

## Add a source

Sources are listed at the top of each course file:

\`\`\`js
man1: ['Karl Marx and Friedrich Engels', 'Manifesto of the Communist Party, chapter 1', '1848', 'https://…'],
\`\`\`

The four parts are the author, the title, the year and the link. Link to the page that holds the words, such as the chapter, not to a contents page. Every source must be used by at least one quotation.

## What the check cannot tell you

It shows that the words are in the linked text. It does not show that the translation is good, that the quotation is fair to its author, or that the note beside it is right. Those need a reader.
`);

write('How-the-code-works', `
OpenManifesto is plain HTML, CSS and JavaScript. It has no build step, no runtime dependencies, and makes no requests to other sites.

## The files

| File | What it does |
|---|---|
| ${file('index.html')} | Loads the scripts in order: lessons, then courses and the other pages, then the app |
| ${file('js/lessons.js')} | The first sources, the Foundations lessons and a description of the step format |
| Course files in \`js/\` | One for each further course, with its sources |
| ${file('js/courses.js')} | Puts the courses in order, with their colours |
| ${file('js/app.js')} | Pages, lessons, scoring and progress |
| ${file('css/style.css')} | The look, shared with [OpenLingo](https://github.com/joshspsuedonym/openlingo). OpenManifesto’s own rules are at the end |
| ${file('sw.js')} | The offline copy |
| ${file('tools/wiki.mjs')} | Writes this wiki from the lesson data |
| \`tests/\` | See [[Tests]] |

[[Writing lessons]] covers the data files.

## Addresses

The part of the address after \`#\` chooses the page: \`#learn\`, \`#paths\`, \`#debates\`, \`#guide\`, \`#timeline\`, \`#words\` or \`#sources\`. Some take a second part, such as \`#lesson/class\`, \`#paths/new\` or \`#debates/state\`.

## Saved progress

Progress is one entry called \`openmanifesto\` in the browser’s \`localStorage\`:

| Field | What it holds |
|---|---|
| \`done\` | Lesson or checkpoint id, and the best score |
| \`miss\` | Questions to practise |
| \`days\` | XP earned on each date |
| \`rev\` | For each question, its review step and the date it is next due |
| \`xp\` | Total XP |
| \`course\` | The course that is open |

A question’s id is its lesson id followed by its position in the lesson. That is why renaming a lesson or moving its questions clears people’s progress for it.

Before each save the app reads the latest copy and applies only the new change, under a lock where the browser has one. Two open tabs can then finish lessons without overwriting each other. If storage is blocked or full, progress lasts for that visit only.

## The offline copy

\`sw.js\` keeps every listed file in a cache named by \`V\`. It answers from the cache first and refreshes it in the background. A new \`V\` makes browsers fetch everything again and delete the old cache. If you change a listed file without changing \`V\`, visitors can keep seeing the old one.
`);

write('Tests', `
You need Node.js 20 or later.

| Command | What it checks | Needs |
|---|---|---|
| \`npm test\` | The shape of the lessons, guide, paths, debates, timeline, glossary and offline file list. It prints the current counts | Nothing |
| \`npm run e2e\` | Plays every lesson and checkpoint in a real browser, and checks each page at phone and desktop width | \`npm ci\` and Chromium |
| \`npm run quotes\` | That every quotation is in its source, word for word | The internet |
| \`npm run cache\` | That \`V\` in \`sw.js\` changed if a cached file changed since \`origin/main\` | The full git history |

To set up the browser test:

\`\`\`sh
npm ci
npx playwright install chromium
npm run e2e
\`\`\`

If you already have Chromium or Chrome, set \`CHROME_PATH\` to it instead of installing another. Screenshots go to \`tests/screenshots\`.

## What GitHub runs

- **On every pull request:** \`npm test\`, the cache check and the browser test.
- **On every push to \`main\`:** \`npm test\` and the browser test.
- **Every Monday:** the quotation check. See [[Quotations and sources]].

Run the first three tests before you finish a change, and say in the pull request what you could not check.
`);

write('_Sidebar', `
**[Open the app](${SITE})**

[[Home]]

**Readers**
- [[Using OpenManifesto]]
- [[Learning paths]]
- [[Debates]]
- [[Guide to the ideas]]
- [[Questions and answers]]

**[[Courses]]**
${C.map(c => `- [[${c.t}]]`).join('\n')}

**Contributors**
- [[Contributing]]
- [[Writing lessons]]
- [[Quotations and sources]]
- [[How the code works]]
- [[Tests]]
`);
write('_Footer', `
Written with AI and not reviewed by a scholar, so expect mistakes. [Report one](${REPO}/issues/new?template=mistake.yml). Text shared under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
`);

// Every [[link]] must lead to a page written above.
const missing = Object.entries(pages).flatMap(([n, t]) => [...t.matchAll(/\[\[([^\]]+)\]\]/g)].filter(m => !pages[slug(m[1])]).map(m => `${n} links to a missing page: ${m[1]}`));
if (missing.length) { console.log(missing.join('\n')); process.exit(1); }
for (const n in pages) fs.writeFileSync(path.join(out, n + '.md'), pages[n]);
console.log(`${Object.keys(pages).length} wiki pages written to ${out}`);
