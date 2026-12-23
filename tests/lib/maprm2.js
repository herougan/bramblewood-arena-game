'use strict';
// 2026-12-24 (package MAPRM2, decision MAPRM2-11 / MAPRM2-HOME): a card parked because no map row takes its skill is out of play (unattainable):
// tests that pin its budget or role leave it out until a map takes it back
module.exports = {parked: c=> !!c && !!c.unattainable && /\(MAPRM2\): off the map lists/.test(c.creatorNote || '')};
