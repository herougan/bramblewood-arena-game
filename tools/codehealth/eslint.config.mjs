// 2026-12-09 (package CODEAI1): ESLint for tools/codehealth/run.sh. The page is one global scope, so no-undef gets every top-level name of every
// page script (deps.js writes it to $CODEHEALTH_OUT/globals.json); no-unused-vars checks locals only (top-level names are used across files).
import globals from 'globals';
import fs from 'node:fs';
import path from 'node:path';

const out = process.env.CODEHEALTH_OUT || '/tmp/codehealth';
let page = [];
try { page = JSON.parse(fs.readFileSync(path.join(out, 'globals.json'), 'utf8')); } catch (e) { console.error('eslint config: no globals.json in ' + out + ' (run deps.js first); no-undef will be noisy'); }

// cheap bug finders from eslint:recommended, for every file
const bugs = {
  // builtinGlobals: true would flag every top-level name against its own globals.json entry; deps.js checks real browser-name clashes
  'no-redeclare': ['error', {builtinGlobals: false}], 'no-dupe-keys': 'error', 'no-duplicate-case': 'error', 'no-dupe-else-if': 'error', 'no-self-compare': 'error',
  'no-self-assign': 'error', 'use-isnan': 'error', 'valid-typeof': 'error', 'no-unreachable': 'warn', 'no-cond-assign': ['warn', 'except-parens'],
  'no-func-assign': 'error', 'no-const-assign': 'error', 'no-unsafe-finally': 'error', 'no-loss-of-precision': 'warn', 'no-constant-binary-expression': 'warn',
};

const pageGlobals = Object.fromEntries(page.map(n => [n, 'writable']));

export default [{ignores: ['**/node_modules/**', '**/*.min.js', 'tests/out/**', 'assets/**', 'hub/**']}, {
  // the page's own scripts (deps.js PAGE) plus the Effects Lab ones: size and complexity rules too
  files: ['bramblewood-*.js', 'arena_app.js', 'tools/skill_costs.js'],
  languageOptions: {
    ecmaVersion: 'latest', sourceType: 'script',
    // browser + worker (the simulator runs the engine in a Web Worker) + commonjs (the engine and tools are also require()d by tests)
    globals: {...globals.browser, ...globals.worker, ...globals.commonjs, ...pageGlobals},
  },
  linterOptions: {reportUnusedDisableDirectives: 'off'},
  rules: {
    complexity: ['warn', 20],
    'max-depth': ['warn', 5],
    'max-lines-per-function': ['warn', {max: 150, skipBlankLines: true, skipComments: true}],
    'no-unused-vars': ['warn', {vars: 'local', args: 'none', caughtErrors: 'none'}],
    'no-undef': ['error', {typeof: false}],
    ...bugs,
  },
}, {
  // tools and tests: Node scripts, with page code inside page.evaluate (hence the page globals); bug rules only
  files: ['tools/**/*.js', 'tests/**/*.js'],
  ignores: ['tools/skill_costs.js'],
  languageOptions: {ecmaVersion: 'latest', sourceType: 'commonjs', globals: {...globals.node, ...globals.browser, ...pageGlobals}},
  rules: {'no-undef': 'error', ...bugs},
}];
