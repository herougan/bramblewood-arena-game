// 2026-12-04 (package ROAD53; owner BAL2-1, 2026-10-24 12:02: "use our agreed philosophy and schedule, not my balancing"): road tuning tools
// never write a per-fight Enemy level (node.enemyLevel). ROAD50 phase 2b, ROAD51 and ROAD52 used it as a lever on 190 fights and ROAD53 took it
// out; every road fight plays at its schedule level (roadEnemyScheduleLevel). The owner-approved exceptions (DF3-2's challenge one-up,
// ROADFIX8-2 a, SIDE2-4 e) are hand-set and listed in tests/bal3-2026-10-24.js. A fix may still clear a level (enemyLevel: null).
//   const NL = require('../road50/no_levels.js'); NL.guard(fix, 'repick')   throws on a fix that sets a level
'use strict';
function guard(fix, where){
  if(fix && fix.enemyLevel != null && fix.enemyLevel !== '') throw new Error(`${where || 'road tool'}: ${fix.code || fix.key} would set enemyLevel ${fix.enemyLevel}; per-fight Enemy levels are off the road (BAL2-1, ROAD53): the schedule decides`);
  return fix;
}
module.exports = {guard};
