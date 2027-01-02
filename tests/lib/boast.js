'use strict';
// 2027-01-02 (BOAST1): before one match in three of a Rivals run the rival says something about his first hand, and Fight comes after the answer. A test that is not about that believes him.
module.exports = async function believe(pg){ const b = await pg.$('#playSubBody [data-ex="boast"][data-v="1"]'); if(!b) return false; await pg.evaluate(()=> document.querySelector('#playSubBody [data-ex="boast"][data-v="1"]').click()); await pg.waitForSelector('#playSubBody [data-ex="fight"]', {timeout: 5000}); return true; };
