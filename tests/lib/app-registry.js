'use strict';
// 2026-12-30 (packages SKILLS2, SKILLS3): the app's trigger and action registry as the page builds it (the two tables and every push / patch on them) and its sentence
// builder, evaluated from arena_app.js without a browser: {TRIGGER_DEFS, ACTION_DEFS, triggerPreviewText, triggerName}.
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..', '..');
const app = fs.readFileSync(path.join(ROOT, 'arena_app.js'), 'utf8'), {grab} = require('../../tools/lib_bramble.js');
// the registry as the page builds it: the two tables and every push / patch on them
const calls = re=>{ const out = []; let m; while((m = re.exec(app))){ let d = 0, k = app.indexOf('(', m.index), q = ''; for(; k < app.length; k++){ const c = app[k]; if(q){ if(c === '\\') k++; else if(c === q) q = ''; } else if(c === '/' && app[k + 1] === '/') k = app.indexOf('\n', k); else if(c === '/' && app[k + 1] === '*') k = app.indexOf('*/', k) + 1; else if("'\"`".includes(c)) q = c; else if(c === '(') d++; else if(c === ')' && --d === 0) break; } out.push(app.slice(m.index, k + 1) + ';'); } return out; };
const src = ['GRANT_SUBS', 'GRANT_ACTS', 'whoOfAction', 'TRIGGER_DEFS', 'ACTION_DEFS', 'sk1Patch', 'FLURRY_ACTS_APP', 'MUSTER_NUMS', 'musterWhat', 'TRIG_PARAMS', 'trigStatusName', 'triggerName', 'TRIGGER_ALWAYS_ON', 'eng50GrantText', 'triggerPreviewText'].map(grab)
  .concat(calls(/^(TRIGGER_DEFS|ACTION_DEFS)\.push\(/gm), calls(/^sk1Patch\(ACTION_DEFS/gm), app.match(/^TRIGGER_ALWAYS_ON\.add\(.*$/gm));
const G = vm.runInNewContext(src.join('\n').replace(/^const (TRIG|ACTION|GRANT|FLURRY|MUSTER)/gm, 'var $1') + '\n({TRIGGER_DEFS, ACTION_DEFS, triggerPreviewText, triggerName});', {TX: require('../../bramblewood-texts.js').TX, PASSIVE_DEFS: [{key:'sturdy', label:'Sturdy', kind:'boolean'}, {key:'flying', label:'Flying', kind:'boolean'}], EN6_BRAMBLE_ACTS: [], dmgWord: t=> t + ' ', getCardDefs: ()=> ({}), console});
module.exports = G;
