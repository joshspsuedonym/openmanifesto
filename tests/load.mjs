import fs from 'node:fs';
import vm from 'node:vm';
export const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
// The data files are the scripts that index.html loads, in the same order, except app.js. Reading the list from
// index.html means a new course file only has to be added there and in sw.js.
export const scripts = [...read('index.html').matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map(m => m[1]);
const box = { window: {} };
vm.createContext(box);
for (const f of scripts) if (f !== 'js/app.js') vm.runInContext(read(f), box);
export const { OM_SOURCES: S, OM_LESSONS: L, OM_COURSES: C, OM_GUIDE: G, OM_FAMILIES: F, OM_PATHS: P, OM_DEBATES: D, OM_EVENTS: E, OM_ERAS: ERAS, OM_WORDS: W } = box.window;
