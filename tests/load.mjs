import fs from 'node:fs';
import vm from 'node:vm';
export const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const box = { window: {} };
vm.createContext(box);
for (const f of ['js/lessons.js', 'js/marx.js', 'js/after-marx.js', 'js/reform.js', 'js/anarchism.js', 'js/accelerationism.js', 'js/liberation.js', 'js/ecology.js', 'js/art.js', 'js/american-left.js', 'js/economics.js', 'js/middle-east.js', 'js/asia.js', 'js/africa.js', 'js/liberties.js', 'js/latin-america.js', 'js/antifascism.js', 'js/unions.js', 'js/courses.js', 'js/guide.js', 'js/paths.js', 'js/debates.js', 'js/timeline.js', 'js/words.js']) vm.runInContext(read(f), box);
export const { OM_SOURCES: S, OM_LESSONS: L, OM_COURSES: C, OM_GUIDE: G, OM_FAMILIES: F, OM_PATHS: P, OM_DEBATES: D, OM_EVENTS: E, OM_ERAS: ERAS, OM_WORDS: W } = box.window;
