// Fails when a file that sw.js caches has changed since the given commit but the cache version V has not,
// because visitors would keep the old copy. Run: node tests/cache.mjs origin/main
import { execFileSync } from 'node:child_process';
import { read } from './load.mjs';
const base = process.argv[2] || 'origin/main', git = (...a) => execFileSync('git', a, { encoding: 'utf8' });
const v = s => s.match(/^const V = '([^']+)';$/m)?.[1];
const files = [...read('sw.js').matchAll(/^ {2}'([^']+)',$/gm)].map(m => m[1]).filter(f => f !== './');
const changed = git('diff', '--name-only', `${base}...HEAD`).split('\n').filter(f => files.includes(f) || f === 'sw.js');
const was = v(git('show', `${git('merge-base', base, 'HEAD').trim()}:sw.js`)), now = v(read('sw.js'));
if (changed.length && was === now) {
  console.log(`ERROR these cached files changed but sw.js still says V = '${now}':\n  ${changed.join('\n  ')}\nChange V in sw.js.`);
  process.exit(1);
}
console.log(changed.length ? `cache version changed from ${was} to ${now}` : 'no cached file changed');
