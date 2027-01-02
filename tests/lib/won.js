'use strict';
// 2027-01-02 (EXANIM1, after OPEN1): about a second after a run ends, what it won opens in a window of its own (.cos2-reveal), and a new rank fills the screen (.fxv-dp.is-modal, "Tap to skip"); a tap or
// Back then belongs to that window first. A test that goes on from a run's end closes them as a player does, until none has come for a moment. Returns how many were closed.
const UP = '.cos2-reveal [data-act="ok"], .fxv-dp.is-modal';
module.exports = async function closeWon(pg, ms){ let n = 0;
  while(n < 20 && await pg.waitForSelector(UP, {timeout: n ? 1500 : ms || 4000}).catch(()=> null)){ await pg.evaluate(UP=>{ const b = document.querySelector(UP); if(b){ b.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true})); b.click(); } }, UP); n++; await pg.waitForTimeout(400); }
  return n; };
