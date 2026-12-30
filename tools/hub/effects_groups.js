// 2026-11-27 (HUB5): the sections of the Effects tab, shared by effects_0_20.js (by list) and effects_cards_0_20.js (by card), so both views group the same way.
// 2026-11-29 (HUB8, owner 17:31: "link actions with their passives like nurse <-> nursing, embrittle with fragile ... On-death arrow would appear with
// the arrow col ... So we see arrow + flying, arroww +..., arrow + on-death"): the one place that says which family a trigger action or a skill belongs to.
// module.exports stays the GROUPS array; .TRIG, .familiesOf(page) and the tables hang off it.
'use strict';
const GROUPS = [
  ['Strikes and attack shapes', 'pounce gash arrow fireArrow fireBolt skyfall snipe volley crabClaws trident octolash fork sweep twinStrike reach stealth siege overwhelm mighty pierce pulverise electricity wave bulldoze recoil counterattack hunter trap ambush dynamite landslide'],
  ['Statuses its hits leave', 'poison venomPulse bleed rend decay corrode daunt weaken web strangle tangle exploit expose fragile brittle stunOnHit confuse sap intimidate enfeeble'],
  ['Each-turn powders and clouds', 'paralysisPowder poisonPowder sleepPowder smokeBomb'],
  ['Defence', 'armor shield bulwark rampart thorns poisonBarbs guardian taunt evasive flying swift sturdy rage regen immunity slow purblind harden'],
  ['Growth, deaths and new units', 'harbinger carrion carnage momentum meiosis bloomCopy offspring hatchling evolute broodkeeper onDeathSpawn spawner parasite loneWolf throng plenty fastForward'],
  ['Team and support', 'swarm pack packHowl packLeader leader inspiring embolden nursing cure foraging herbalist repair fletcher armourer illuminate'],
  ['Day, night, weather and senses', 'tide diurnal nocturnal storm heat dry darksight keenSense'],
  ['Resources and cards', 'delivery forestry draw'],
];
// Trigger icons, shared by both views.
const TRIG = { onSpawn: ['⬆️', 'On Emerge'], onDeath: ['💀', 'On Perish'], onAttack: ['⚔️', 'On Strike'], onAttacked: ['🛡', 'On Struck'], onReady: ['✅', 'On Ready'],
  onKill: ['🎯', 'On Kill'], onHealed: ['💚', 'On Nursed'], onHeal: ['🍼', 'On Nurse'], onAction: ['🔁', 'On Action'], perTurn: ['🔁', 'Every Turn'], onPitch: ['🃏', 'On Pitch'],
  onDiscard: ['🗑', 'On Discard'], onAllyPlayed: ['🤝', 'On Ally Played'], onCharge: ['⚡', 'Charge'],
  onBramble: ['💢', 'On Breakthrough'], onAfflict: ['🧪', 'On Affliction'], onLow: ['💔', 'At Half Health'], onPlay: ['🐾', 'Unleash'] }; // SKILLS2 (2026-12-30): + the three new ones; On Round Start is Every Turn, On Hit is On Strike
// An action whose family is not its own key or label in the game. null: no family, even though a skill shares its label.
const ACTION_FAMILY = { heal: 'nursing', drawCard: 'draw', gain: 'delivery', missile: 'skyfall', forage: 'foraging', pulse: 'venomPulse',
  cleanse: 'cure', spawnCard: 'spawner', swapPositions: 'scurry', vulnerable: null };
// A skill that is a form of another skill's family (not a trigger form).
const SKILL_FAMILY = { brittle: 'fragile' };
// A family no skill stands for.
const VIRTUAL = { draw: { label: 'Draw', icon: '🎴' } };
const ICON_TRIG = { '⬆️': 'onSpawn', '💀': 'onDeath' }; // the shorthand skills "⬆️ Rend" (rendPlay), "💀 Rend" (rendDeath / rendAround)

// page: { actions: [{key, label}], skills: [{key, label, icon, hidden, retired, kind}] } read inside the built game.
// Returns ofAction(doKey) -> family key or null; ofSkill(key) -> { fam, on } (on: a trigger key for a shorthand form, null for a member) or null;
// info(fam) -> { label, icon }; map: action key -> family (every action the game lists, for the report).
function familiesOf(page) {
  const sk = {}; page.skills.forEach(s => { if (!sk[s.key]) sk[s.key] = s; });
  const live = s => s && !s.retired && s.kind !== 'grant';
  const byLabel = {}; page.skills.forEach(s => { if (live(s) && !s.hidden) { const l = String(s.label || '').toLowerCase(); if (l && !byLabel[l]) byLabel[l] = s.key; } });
  const short = {}; // shorthand skill key -> { fam, on }
  page.skills.forEach(s => { const m = /^(.+?)(Play|Death|Around)$/.exec(s.key), ic = String(s.label || '').split(' ')[0];
    if (m && ICON_TRIG[ic]) short[s.key] = { fam: m[1], on: ICON_TRIG[ic], label: String(s.label).slice(ic.length).trim(), icon: s.icon }; });
  const actLabel = {}; page.actions.forEach(a => { actLabel[a.key] = a.label; });
  const virt = Object.assign({}, VIRTUAL);
  Object.values(short).forEach(f => { if (!sk[f.fam] && !virt[f.fam]) virt[f.fam] = { label: actLabel[f.fam] || f.label, icon: f.icon || '' }; });
  const ofAction = k => {
    if (k in ACTION_FAMILY) { const f = ACTION_FAMILY[k]; return f && (sk[f] || virt[f]) ? f : null; } // a table entry for a skill the game lacks: no family
    if (live(sk[k])) return k; // the engine's own name: action poison / skill poison, arrow / arrow, rend / rend ...
    if (virt[k]) return k; // harden -> ⬆️ Harden / 💀 Harden
    const l = String(actLabel[k] || '').toLowerCase(); return byLabel[l] || null; // the same name: Stun -> Stun (stunOnHit), Pulse -> Pulse (venomPulse)
  };
  const ofSkill = k => short[k] ? { fam: short[k].fam, on: short[k].on } : SKILL_FAMILY[k] ? { fam: SKILL_FAMILY[k], on: null } : null;
  const info = f => virt[f] || (sk[f] ? { label: sk[f].label, icon: sk[f].icon || '' } : { label: f, icon: '' });
  const map = {}; page.actions.forEach(a => { map[a.key] = ofAction(a.key); });
  return { ofAction, ofSkill, info, map, isVirtual: f => !!virt[f] };
}
// The page side: what familiesOf needs, as a string to evaluate in the built game.
const PAGE_JS = `({ actions: ACTION_DEFS.map(a => ({ key: a.key, label: String(a.label || '') })),
  skills: [].concat(typeof SKILL_DEFS !== 'undefined' ? SKILL_DEFS : [], PASSIVE_DEFS).map(x => ({ key: x.key, label: String(x.label || ''), icon: SKILL_ICON[x.key] || '', hidden: !!x.hidden, retired: !!x.retired, kind: x.kind || '' })) })`;
// The build id the docs were made from (version.json), stamped into each doc so the hub build can tell a stale one.
const buildId = root => { try { return JSON.parse(require('fs').readFileSync(require('path').join(root, 'version.json'), 'utf8')).build || ''; } catch (e) { return ''; } };
module.exports = GROUPS;
Object.assign(module.exports, { GROUPS, TRIG, ACTION_FAMILY, SKILL_FAMILY, VIRTUAL, familiesOf, PAGE_JS, buildId });
