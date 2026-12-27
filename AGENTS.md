# AGENTS.md: OpenManifesto

| File | What it is |
|---|---|
| `js/lessons.js` | Sources, the Foundations lessons and planned courses. The step format is described at the top. |
| `js/marx.js`, `js/after-marx.js`, `js/reform.js`, `js/anarchism.js`, `js/accelerationism.js`, `js/liberation.js`, `js/ecology.js`, `js/art.js`, `js/american-left.js`, `js/economics.js`, `js/middle-east.js`, `js/asia.js`, `js/africa.js`, `js/liberties.js`, `js/latin-america.js`, `js/antifascism.js`, `js/unions.js` | One file for each further course, with its sources. |
| `js/courses.js` | The list of courses, their units and colours. |
| `js/guide.js` | Families and guide entries. |
| `js/paths.js` | Learning paths: short routes through lessons from any course. |
| `js/debates.js` | Debates. The cases are in our own words and never presented as quotations. |
| `js/timeline.js`, `js/words.js` | The timeline and the glossary. Each date must appear in the lesson it links to. |
| `js/app.js` | Pages, lessons, scoring and progress (`localStorage`). |
| `css/style.css` | Shares its look with OpenLingo. OpenManifesto's own rules are at the end. |
| `tools/wiki.mjs` | Writes the GitHub wiki from the lesson data. GitHub publishes it after each change to `main`, so edit the wiki's text here. |
| `sw.js` | Offline cache. Change `V` whenever a file changes. |

- **Quote only what `npm run quotes` can confirm.** Every quotation needs a source with a link. Never quote from memory.
- **Describe each idea as its supporters would, then give the strongest objection.** Say so when a claim is disputed.
- **Name violence plainly,** whoever did it. Describe violent movements without giving them slogans, links or instructions.
- **Plain, short sentences.** Explain a term the first time it appears.
- **No build step, no runtime dependencies, no requests to other sites.**
- Run all three tests before finishing, and say what you could not check.

## Working together

Several people and AI tools (Claude Code, Cursor, Codex) work on this repository, so keep each change easy to review and hand over.

- **One branch and one pull request for each change.** Never push to `main`. Sammy merges.
- **Keep a pull request to one subject,** such as one course, one bug or one tool. Say in it what changed, how you checked it, and what you could not check.
- **Before you start, look at the open pull requests.** If one already changes the same file, say so in yours, because whichever merges second will conflict.
- **Lesson ids and step order are part of people's saved progress.** Renaming a lesson id or moving its questions clears their scores and reviews for it, so do it only when the pull request says why.
- **Update the counts in README.md** when you add or remove lessons, guide entries, paths, debates, events or words. `npm test` prints the current numbers.
