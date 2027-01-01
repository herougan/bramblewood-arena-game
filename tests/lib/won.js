'use strict';
// 2027-01-02 (EXANIM1, after OPEN1): about a second after a run ends, what it won opens in a window of its own (.cos2-reveal) over whatever page is there; a tap or Back then belongs to that window
// first. A test that goes on from a run's end closes it as a player does: Continue, until none has come for a moment. Returns how many were closed.
module.exports = async function closeWon(pg, ms){ let n = 0;
  while(n < 20 && await pg.waitForSelector('.cos2-reveal [data-act="ok"]', {timeout: n ? 1500 : ms || 4000}).catch(()=> null)){ await pg.evaluate(()=>{ const b = document.querySelector('.cos2-reveal [data-act="ok"]'); if(b) b.click(); }); n++; await pg.waitForTimeout(200); }
  return n; };
