
function uxgSeen(k, max){ try{ const o = JSON.parse(localStorage.getItem(UXG_KEY) || '{}'); return (o[k] || 0) >= (max || 1); }catch(e){ return false; } }
function uxgBump(k){ try{ const o = JSON.parse(localStorage.getItem(UXG_KEY) || '{}'); o[k] = (o[k] || 0) + 1; localStorage.setItem(UXG_KEY, JSON.stringify(o)); }catch(e){} }
__bwLateIn.appl00=1;
