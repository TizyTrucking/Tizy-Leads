// Runs test/routes.mjs against a stand-in for the database package, in a temporary copy of the project.
// No real database is touched. Usage: node test/run-routes.mjs
import { cpSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const tmp = join(tmpdir(), 'tizy-routes-test');
rmSync(tmp, { recursive: true, force: true });
cpSync(root, tmp, { recursive: true, filter: (s) => !s.includes('node_modules') && !s.includes('.next') });
mkdirSync(join(tmp, 'node_modules/pg'), { recursive: true });
writeFileSync(join(tmp, 'node_modules/pg/package.json'), '{"name":"pg","type":"module","main":"index.js"}');
writeFileSync(join(tmp, 'node_modules/pg/index.js'), 'class Pool { query(t, p) { return globalThis.__q(t, p); } }\nexport default { Pool };\n');
process.exit(spawnSync('node', ['test/routes.mjs'], { cwd: tmp, stdio: 'inherit' }).status ?? 1);
