# OpenManifesto

**Use it online: https://joshspsuedonym.github.io/openmanifesto/**

[![Screenshot of OpenManifesto](.github/screenshot.png)](https://joshspsuedonym.github.io/openmanifesto/)

Short lessons on Marxism, anarchism, accelerationism and the wider left. It runs in your browser, needs no account and works offline.

> [!WARNING]
> **This project is vibe-coded.** The lessons, the guide and the code were written with an AI model (Claude). No scholar has reviewed them, so mistakes and unfair summaries are likely. Read the linked originals before relying on anything here.

## What's in it

- **Foundations:** eight lessons with 34 questions, on class, profit, history, anarchism, accelerationism, reform or revolution, the wider left, and what happened in practice.
- **Guide:** 55 traditions in eight families, with search.
- **Sources:** all 15 quotations, each linked to the full text.
- **Practice:** a unit test, and a list of the questions you missed.

Lessons include the main objections to each idea and the record of communist states. A few guide entries, such as right and militant accelerationism, are not left-wing. They are there because they share a name with ideas that are.

Courses on each tradition are planned but not written.

## Use it

Use the link above, or download the files and open `index.html` in a browser. There is nothing to build. Progress is kept in your browser and sent nowhere.

## Tests

```sh
npm test            # checks the lesson and guide data
npm run quotes      # downloads each source and checks every quotation word for word
npm i && npm run e2e   # plays every lesson in a browser (set CHROME_PATH to use one you have)
```

## Licence

MIT for the code and lesson text. Quotations belong to their authors and translators. The Rubik font is under the SIL Open Font License (`fonts/OFL.txt`).
