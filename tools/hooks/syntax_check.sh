#!/usr/bin/env bash
# 2026-12-14 (package HOOKS1): PostToolUse hook. After an Edit / Write of a .js file, `node --check` it and tell Claude when it no
# longer parses (a broken file is caught at the edit, not after a 1-2 minute smoke run). Reports only: always exits 0.
node -e '
const fs = require("fs"), cp = require("child_process");
let ev = {}; try { ev = JSON.parse(fs.readFileSync(0, "utf8")); } catch (e) { process.exit(0); }
const ti = ev.tool_input || {}, f = ti.file_path || "";
if (!/\.(js|cjs|mjs)$/.test(f) || !fs.existsSync(f)) process.exit(0);
const r = cp.spawnSync(process.execPath, ["--check", f], { encoding: "utf8", timeout: 20000 });
if (r.status === 0) process.exit(0);
const err = (r.stderr || r.error && String(r.error) || "").trim().split("\n").slice(0, 6).join("\n");
const msg = `node --check failed for ${f} after this edit (tools/hooks/syntax_check.sh). Fix the syntax before running tests:\n${err}`;
console.log(JSON.stringify({ systemMessage: msg, hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: msg } }));
'
exit 0
