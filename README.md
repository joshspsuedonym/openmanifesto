# OpenManifesto

**Use it online: https://joshspsuedonym.github.io/openmanifesto/**

[![Screenshot of OpenManifesto](.github/screenshot.png)](https://joshspsuedonym.github.io/openmanifesto/)

Short lessons on Marxism, anarchism, accelerationism and the wider left. It runs in your browser, needs no account and works offline.

> [!WARNING]
> **This project is vibe-coded.** The lessons, the guide and the code were written with an AI model (Claude). No scholar has reviewed them, so mistakes and unfair summaries are likely. Read the linked originals before relying on anything here.

## What's in it

- **Foundations:** 8 lessons on class, profit, history, anarchism, accelerationism, reform or revolution, the wider left, and what happened in practice.
- **Marx and Engels:** 24 lessons on their lives, the philosophy, the Manifesto, Capital, the state, and the case against.
- **Marxism after Marx:** 24 lessons on Lenin, Luxemburg, the Soviet Union, Gramsci, the Frankfurt School, Mao, C. L. R. James, Cuba and the fall of the USSR.
- **Socialism by reform:** 28 lessons on co-operatives, Bernstein, Red Vienna, Sweden, Britain in 1945, Chile, market socialism, today’s demands and housing.
- **Anarchism:** 24 lessons on the idea, the founders, the main currents, the history, how it might work, and the arguments against it.
- **Accelerationism:** 24 lessons on Marx and machines, Deleuze and Guattari, the Ccru, the left, right and Silicon Valley strands, how to recognise the violent far-right use of the word, and the objections.
- **Liberation movements:** 24 lessons on feminism, Black radical and anti-colonial thought, queer liberation, disability and the arguments between them.
- **Ecology:** 24 lessons on Marx and the soil, the commons, social ecology, green bans, climate justice, degrowth and the Green New Deal.
- **Unions and strikes:** 28 lessons on the first unions, America’s labour wars, general strikes, race and women in the movement, decline, the arguments for and against unions, and how to assess a pay deal.
- **Fascism and antifascism:** 24 lessons on definitions, Italy and Germany, fascism in power, the left’s theories, resistance and the argument today.
- **Latin America:** 24 lessons on Haiti and Mexico, coups and guerrillas, liberation theology, the disappeared, the pink tide and today’s movements.
- **Civil liberties:** 24 lessons on free speech, the vote and fair trials, red scares and secret files, what happened when the left took power, and today’s arguments.
- **Africa:** 24 lessons on colonial rule and resistance, independence, African socialism, apartheid, debt and the movements of today.
- **Asia:** 24 lessons on China, India, Indochina, Indonesia, Korea, Iran and the movements of today.
- **Middle East:** 28 lessons on the end of the Ottoman Empire, Palestine and Israel, Arab socialism, Iraq’s Communists, South Yemen, Lebanon, Turkey and the Kurds, and the risings since 2011.
- **Economics:** 24 lessons on value and money, slumps and inflation, how Soviet planning worked, market and participatory socialism, co-ops, land, public banks, inequality, tax and trade.
- **The American left:** 24 lessons on Black Reconstruction, the Populists, Debs and the Socialists, the Communists, socialists in the civil rights movement, the New Left, Red Power, Occupy and the DSA.
- **Art and culture:** 24 lessons on Shelley and Morris, revolutionary art and socialist realism, Brecht and Benjamin, protest songs, the Situationists, theatre and film, and who owns culture.
- **Guide:** 55 traditions in eight families, linked to the lessons that cover them. The search finds lessons too.
- **Sources:** every quotation, each linked to the full text.
- **Learning paths:** 11 short routes through the courses, such as “Marx in a week” and “Why the left splits”.
- **Debates:** 8 questions, each answered from four sides, with the hardest question for each side.
- **Timeline and glossary:** 131 dated events and 60 words, each linked to a lesson. Glossary words can be opened inside lessons.
- **Review:** questions from finished lessons come back after a day, then at longer gaps of up to 90 days.
- **Practice:** a checkpoint for each unit, a list of the questions you missed, a daily goal and a streak. Nothing is locked.
- **Links:** every lesson has its own address to share, and a link to report a mistake on GitHub.
- **Backups:** save your progress to a file and load it in another browser or on another device. Nothing is uploaded.

Lessons include the main objections to each idea and the record of communist states. A few guide entries, such as right and militant accelerationism, are not left-wing. They are there because they share a name with ideas that are.

All the courses planned so far are written.

The look is shared with [OpenLingo](https://github.com/joshspsuedonym/openlingo).

## Use it

Use the link above, or download the files and open `index.html` in a browser. There is nothing to build. Progress is kept in your browser and sent nowhere. To move it, use “Save a backup” and “Load a backup” at the bottom of the Sources page.

## Wiki

The [wiki](https://github.com/joshspsuedonym/openmanifesto/wiki) lists every lesson and explains how to contribute. `tools/wiki.mjs` writes it from the lesson data, and GitHub publishes it after each change to `main`. Edit that file, not the wiki. To see the pages first, run `npm run wiki`, which puts them in `wiki/`.

## Tests

Use Node.js 20 or later. The browser test needs Chromium. After installing the dependencies, run `npx playwright install chromium` or set `CHROME_PATH` to an existing browser executable.

```sh
npm test            # checks the lesson and guide data
npm run quotes      # downloads each source and checks every quotation word for word
npm ci              # installs the test dependencies
npm run e2e         # plays every lesson in a browser
npm run cache       # checks that sw.js has a new version if a cached file changed since origin/main
```

GitHub runs `npm test`, the cache check and the browser test on every pull request and on each push to `main`. The quotation check needs many outside sites, so it runs once a week instead (Mondays, and by hand from the Actions tab). When it finds a problem it opens an issue called “Weekly source check found problems”, or adds a comment to that issue if it is still open.

## Licence

- **Code:** MIT (`LICENSE`). This covers `index.html`, `js/app.js`, `sw.js`, the CSS, the icons and the tests.
- **Lesson text:** [Creative Commons Attribution-NonCommercial-ShareAlike 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) (`LICENSE-LESSONS`). This covers the lessons, guide, learning paths, debates, timeline and glossary, which are every file in `js/` except `js/app.js`. You may copy, share and adapt them for free if you credit OpenManifesto, don't use them commercially, and share your changes under the same licence.
- **Quotations** belong to their authors and translators.
- **The Rubik font** is under the SIL Open Font License (`fonts/OFL.txt`).
