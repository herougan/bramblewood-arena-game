#!/usr/bin/env node
// 2026-12-14 (package HOOKS1): the Claude Code hooks. tools/hooks/guard.py (run from a copy in a temp tree, so the real release flag and
// .claude/hooks.log are never touched) gets sample tool calls: generated-file edits, pushes to main and of a package branch (with and without
// the release override), force pushes, secret reads, Supabase write SQL through the MCP; tools/hooks/syntax_check.sh reports a broken .js;
// tools/ci/check_skills.py passes on .claude/skills and fails on planted bad skills; .claude/settings.json wires both hooks.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
let fail = 0, n = 0; const ok = (c, m)=>{ n++; if(!c){ fail++; console.log('  x', m); } };
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'hooks1-')), mk = (f, d)=>{ fs.mkdirSync(path.dirname(path.join(T, f)), {recursive: true}); fs.writeFileSync(path.join(T, f), d); };
mk('tools/hooks/guard.py', fs.readFileSync(path.join(ROOT, 'tools/hooks/guard.py')));
mk('.claude/.keep', '');
mk('supabase/proposed/fold-x.sql', "-- fold X (record: fold-x.md)\ncreate table public.card_overrides_backup_x as select * from public.card_overrides where id = 'a';\n\ndelete from public.card_overrides\n   where id = 'a';  -- folded\n");
mk('home/.pixellab-token', 'not-a-real-token');
const git = (cwd, ...a)=> cp.execFileSync('git', a, {cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']});
const gcfg = ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'init.defaultBranch=main'];
git(T, ...gcfg, 'init', '-q', '--bare', 'remote.git');
git(T, ...gcfg, 'clone', '-q', 'remote.git', 'onmain');
const MAIN = path.join(T, 'onmain'), PKG = path.join(T, 'onpkg');
fs.writeFileSync(path.join(MAIN, 'a.txt'), 'a');
git(MAIN, 'checkout', '-q', '-b', 'main'); git(MAIN, 'add', '.'); git(MAIN, ...gcfg, 'commit', '-qm', 'a'); git(MAIN, 'push', '-q', '-u', 'origin', 'main');
git(T, 'clone', '-q', 'remote.git', 'onpkg'); git(PKG, 'checkout', '-q', '-b', 'pkg-x'); git(PKG, 'push', '-q', '-u', 'origin', 'pkg-x');
for (const f of ['index.html', 'docs/index.html', 'assets/lang/de.js', 'assets/lang/README.md', 'docs/game-texts.xlsx', 'arena_app.js', '.env', '.env.example', 'docs/guides/token-savings.md', 'tools/lvl10/tokens_2026_11_19.js'])
  { fs.mkdirSync(path.dirname(path.join(PKG, f)), {recursive: true}); fs.writeFileSync(path.join(PKG, f), 'x'); }

const env = Object.assign({}, process.env, {HOME: path.join(T, 'home')}); delete env.BW_RELEASE;
let ms = 0, calls = 0;
const guard = (ev, extra = {})=>{
  const t0 = Date.now();
  const r = cp.spawnSync('python3', [path.join(T, 'tools/hooks/guard.py')], {input: typeof ev === 'string' ? ev : JSON.stringify(ev), encoding: 'utf8', env: Object.assign({}, env, extra)});
  ms += Date.now() - t0; calls++;
  return r;
};
const bash = (command, cwd = PKG, extra)=> guard({hook_event_name: 'PreToolUse', tool_name: 'Bash', cwd, tool_input: {command}}, extra);
const blocks = (r, rule)=> r.status === 2 && /^BLOCKED by tools\/hooks\/guard\.py\. Rule "/.test(r.stderr) && rule.test(r.stderr);
const passes = r=> r.status === 0 && !r.stderr;
const PUSH = /push main only in an approved release.*Push your package branch instead.*--release on/s, FORCE = /no force push.*Push without --force/s;

// 1. generated files
const edit = (tool, f)=> guard({tool_name: tool, cwd: PKG, tool_input: {file_path: path.join(PKG, f), old_string: 'x', new_string: 'y'}});
ok(blocks(edit('Edit', 'index.html'), /generated files are never edited by hand.*index\.html.*assemble_arena\.py/s), 'Edit index.html is blocked, the message names the build command');
ok(blocks(edit('Write', 'assets/lang/de.js'), /assets\/lang\/de\.js.*lang\/<code>\.json/s), 'Write assets/lang/de.js is blocked, the fix is lang/<code>.json');
ok(blocks(edit('MultiEdit', 'docs/game-texts.xlsx'), /docs\/game-texts\.xlsx.*export_texts\.py/s), 'MultiEdit docs/game-texts.xlsx is blocked');
ok(passes(edit('Edit', 'arena_app.js')) && passes(edit('Edit', 'docs/index.html')) && passes(edit('Write', 'assets/lang/README.md')), 'arena_app.js, docs/index.html, assets/lang/README.md pass');

// 2. pushes: main and force blocked, package branches pass
ok(blocks(bash('git push origin main'), PUSH), 'git push origin main is blocked with the rule and the fix');
for (const c of ['git push origin HEAD:main', 'git push origin pkg-x:refs/heads/main', 'git push origin :main', 'git push --all origin', 'git push --delete origin main',
  'bash -c "git push origin main"', 'FOO=1 timeout 60 git push -q origin main', `git -C ${MAIN} push`, `cd ${MAIN} && git push`, 'git status\ngit push origin main'])
  ok(blocks(bash(c), PUSH), `blocked as a push to main: ${c.replace(T, '$T')}`);
ok(blocks(bash('git push', MAIN), PUSH) && blocks(bash('git push origin HEAD', MAIN), PUSH), 'a bare git push / HEAD while on main is blocked');
for (const c of ['git push', 'git push -u origin pkg-x', 'git push origin HEAD', 'git push origin pkg-x:pkg-x', 'git log --oneline main..pkg-x && git push origin pkg-x',
  'git push --dry-run origin main', 'echo "git push origin main"', "cat > /tmp/notes.md <<'EOF'\ngit push origin main\nEOF\necho done", 'git pull origin main'])
  ok(passes(bash(c)), `passes: ${c.split('\n')[0]}`);
for (const c of ['git push -f origin pkg-x', 'git push --force origin pkg-x', 'git push --force-with-lease origin pkg-x', 'git push origin +pkg-x', 'git push -uf origin pkg-x'])
  ok(blocks(bash(c), FORCE), `force push blocked: ${c}`);
// the release override
const rel = (...a)=> cp.spawnSync('python3', [path.join(T, 'tools/hooks/guard.py'), '--release', ...a], {encoding: 'utf8', env});
ok(/override: off/.test(rel('status').stdout), '--release status: off at first');
ok(/override: ON/.test(rel('on', '5').stdout) && fs.existsSync(path.join(T, '.claude/release-ok')), '--release on 5 writes the flag file');
ok(passes(bash('git push origin main')) && passes(bash('git push', MAIN)) && passes(bash('git push --force origin pkg-x')), 'with the override: main and force pushes pass');
ok(/override: off/.test(rel('off').stdout) && !fs.existsSync(path.join(T, '.claude/release-ok')), '--release off removes it');
ok(blocks(bash('git push origin main'), PUSH), 'after --release off main is blocked again');
fs.writeFileSync(path.join(T, '.claude/release-ok'), `${Math.floor(Date.now() / 1000) - 60} expired\n`);
ok(blocks(bash('git push origin main'), PUSH), 'an expired flag does not open main');
fs.unlinkSync(path.join(T, '.claude/release-ok'));
ok(passes(bash('git push origin main', PKG, {BW_RELEASE: '1'})), 'BW_RELEASE=1 in the environment opens main');

// 3. secrets
const read = (f, tool = 'Read')=> guard({tool_name: tool, cwd: PKG, tool_input: tool === 'Read' ? {file_path: f} : {pattern: 'x', path: f}});
ok(blocks(read(path.join(PKG, '.env')), /never print tokens.*\.env/s), 'Read .env is blocked');
ok(blocks(read(path.join(T, 'home/.pixellab-token')), /never print tokens/), 'Read a token file is blocked');
ok(blocks(read(path.join(PKG, '.env'), 'Grep'), /never print tokens/), 'Grep in .env is blocked');
ok(passes(read(path.join(PKG, '.env.example'))) && passes(read(path.join(PKG, 'docs/guides/token-savings.md'))) && passes(read(path.join(PKG, 'tools/lvl10/tokens_2026_11_19.js'))), '.env.example, token-savings.md, tokens_*.js pass');
ok(blocks(bash('cat .env'), /never print tokens/) && blocks(bash('head -c 20 ~/.pixellab-token'), /never print tokens/) && blocks(bash('grep KEY .env | cut -c1-5'), /never print tokens/), 'cat / head / grep of a secret file in Bash are blocked');
ok(passes(bash('ls -la .env')) && passes(bash('grep -rn token tools/lvl10')) && passes(bash('echo X=1 >> .env')) && passes(bash('cat tools/lvl10/tokens_2026_11_19.js')), 'ls, grep for the word, writing, a tokens_*.js file pass');

// 4. Supabase write SQL through the MCP
const sql = (query, tool = 'mcp__Supabase__execute_sql')=> guard({tool_name: tool, cwd: PKG, tool_input: query === undefined ? {project_id: 'p'} : {project_id: 'p', query, name: 'm'}});
const SQLW = /live database writes only through the apply flow.*supabase\/proposed/s;
ok(passes(sql('select count(*) from public.card_overrides where updated_at > now() - interval \'1 day\'')), 'read-only select passes');
ok(passes(sql("with x as (select 1 as a) select * from x where 'please delete' <> ''")) && passes(sql('explain select created_at from profiles')), 'with-select, a string saying delete, explain pass');
ok(blocks(sql('delete from public.card_overrides'), SQLW), 'a delete not from a file is blocked');
ok(blocks(sql("update profiles set rating = 9000 where id = 'u'", 'mcp__supabase__execute_sql'), SQLW) && blocks(sql('drop table x', 'mcp__plugin_db_supabase__execute_sql'), SQLW), 'other server names (lower case, plugin) are checked too');
ok(passes(sql("delete from public.card_overrides where id = 'a';")) && passes(sql("create table public.card_overrides_backup_x as select * from public.card_overrides where id = 'a'")), 'whole statements copied from supabase/proposed/fold-x.sql pass (whitespace and comments aside)');
ok(blocks(sql("delete from public.card_overrides"), SQLW) && blocks(sql("delete from public.card_overrides where id = 'b'"), SQLW), 'a cut-down or changed statement is blocked');
ok(passes(sql("delete from public.card_overrides where id = 'a'", 'mcp__Supabase__apply_migration')) && blocks(sql('alter table profiles disable row level security', 'mcp__Supabase__apply_migration'), SQLW), 'apply_migration: from a file passes, new SQL is blocked');
const unseen = sql(undefined);
ok(unseen.status === 0 && /could not see the SQL/.test(JSON.parse(unseen.stdout || '{}').systemMessage || ''), 'SQL the hook cannot see: a warning, not a block');

// 5. fail open, the log, speed
ok(guard('not json').status === 0 && guard({tool_name: 'Bash', cwd: PKG, tool_input: {command: 'echo "unterminated'}}).status === 0, 'bad input or an unparsable command lets the call through');
const log = fs.readFileSync(path.join(T, '.claude/hooks.log'), 'utf8');
ok(['block-generated', 'block-push-main', 'block-force-push', 'block-secret-read', 'block-sql-write', 'warn-sql-unseen', 'release-on', 'guard-error'].every(k=> log.includes(k)), 'blocks, warnings, the override and errors are logged');
ok(!/not-a-real-token/.test(log), 'the log never holds a secret');
ok(ms / calls < 1000, `guard.py averages under 1 s a call (${Math.round(ms / calls)} ms)`);

// 6. syntax hook: reports, never blocks
mk('good.js', 'const a = 1;\n'); mk('bad.js', 'const a = {;\n'); mk('notes.md', '{');
const post = f=> cp.spawnSync('bash', [path.join(ROOT, 'tools/hooks/syntax_check.sh')], {input: JSON.stringify({hook_event_name: 'PostToolUse', tool_name: 'Edit', tool_input: {file_path: path.join(T, f)}}), encoding: 'utf8'});
const bad = post('bad.js'); let out = {}; try { out = JSON.parse(bad.stdout); } catch (e) { }
ok(bad.status === 0 && out.hookSpecificOutput && out.hookSpecificOutput.hookEventName === 'PostToolUse' && /node --check failed for .*bad\.js[\s\S]*SyntaxError/.test(out.hookSpecificOutput.additionalContext), 'a broken .js: exit 0, the error goes to Claude as additionalContext');
ok(post('good.js').status === 0 && post('good.js').stdout === '' && post('notes.md').stdout === '' && post('missing.js').stdout === '', 'a good .js, a non-.js file and a missing file: silent');

// 7. skill files
const cs = cp.spawnSync('python3', [path.join(ROOT, 'tools/ci/check_skills.py')], {encoding: 'utf8'});
ok(cs.status === 0 && /0 problem/.test(cs.stdout), 'check_skills.py: every .claude/skills file passes: ' + cs.stdout.trim().split('\n').pop());
mk('skills/good-one/SKILL.md', '---\nname: good-one\ndescription: Use when testing.\n---\n# x\n');
mk('skills/angle/SKILL.md', '---\nname: angle\ndescription: Use for art/maps/<id>.png\n---\n');
mk('skills/Bad_Name/SKILL.md', '---\nname: Bad_Name\ndescription: x\ncolour: red\n---\n');
mk('skills/long/SKILL.md', '---\nname: long\ndescription: ' + 'a'.repeat(1025) + '\n---\n');
mk('skills/nofm/SKILL.md', '# no frontmatter\n'); mk('skills/other/SKILL.md', '---\nname: something-else\ndescription: x\n---\n');
const cb = cp.spawnSync('python3', [path.join(ROOT, 'tools/ci/check_skills.py'), path.join(T, 'skills')], {encoding: 'utf8'});
ok(cb.status === 1 && /angle: description contains < or >/.test(cb.stdout) && /Bad_Name: unknown key "colour"/.test(cb.stdout) && /Bad_Name: name "Bad_Name" is not kebab-case/.test(cb.stdout)
  && /long: description is 1025 characters/.test(cb.stdout) && /nofm: no frontmatter/.test(cb.stdout) && /other: name "something-else" differs from its folder/.test(cb.stdout) && !/good-one/.test(cb.stdout), 'check_skills.py flags each planted problem and passes the good skill');

// 8. wiring and docs
const st = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude/settings.json'), 'utf8')).hooks;
const pre = st.PreToolUse || [], postH = st.PostToolUse || [];
const preGuard = m=> pre.some(g=> g.matcher === m && g.hooks.some(h=> /tools\/hooks\/guard\.py/.test(h.command)));
ok(preGuard('Edit|Write|MultiEdit|NotebookEdit|Read|Grep|Bash'), 'PreToolUse runs guard.py on Edit, Write, MultiEdit, NotebookEdit, Read, Grep, Bash');
const mcpM = pre.find(g=> /upabase/.test(g.matcher));
ok(mcpM && ['mcp__Supabase__execute_sql', 'mcp__supabase__apply_migration'].every(t=> new RegExp(mcpM.matcher).test(t)) && !new RegExp(mcpM.matcher).test('mcp__Supabase__list_tables') && preGuard(mcpM.matcher), 'the Supabase matcher takes execute_sql / apply_migration only');
ok(postH.some(g=> g.matcher === 'Edit|Write|MultiEdit' && g.hooks.some(h=> /tools\/hooks\/syntax_check\.sh/.test(h.command))), 'PostToolUse runs syntax_check.sh on Edit, Write, MultiEdit');
const rd = f=> fs.readFileSync(path.join(ROOT, f), 'utf8');
ok(/guard\.py --release on/.test(rd('.claude/skills/release/SKILL.md')) && /guard\.py --release off/.test(rd('.claude/skills/release/SKILL.md')) && /--release on/.test(rd('docs/workflows/release.md')), 'the release skill and release.md open and close the override');
ok(/security-review\/SKILL\.md/.test(rd('.claude/agents/package-reviewer.md')) && /^---\nname: security-review\n/.test(rd('.claude/skills/security-review/SKILL.md')), 'package-reviewer points to the security-review skill');
ok(/docs\/briefs\/TEMPLATE\.md/.test(rd('.claude/skills/merge-and-test/SKILL.md')) && ['DONE', 'DONE_WITH_CONCERNS', 'NEEDS_CONTEXT', 'BLOCKED'].every(s=> rd('docs/briefs/TEMPLATE.md').includes(s)), 'merge-and-test points to the brief template with its four statuses');
ok(/claude-code-security-review/.test(rd('CREDITS.md')) && /obra\/superpowers/.test(rd('CREDITS.md')) && /skill-creator/.test(rd('CREDITS.md')), 'CREDITS.md names the three sources');

fs.rmSync(T, {recursive: true, force: true});
console.log(fail ? `hooks1: ${fail} of ${n} checks failed` : `hooks1: all ${n} checks passed`); process.exit(fail ? 1 : 0);
