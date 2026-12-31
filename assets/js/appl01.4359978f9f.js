
function journeyStripHTML(id){
  const side = [0, 1].find(i=> JOURNEY3.some(p=> p[i] === id)); if(side == null) return '';
  const defs = getCardDefs(), met = seenCardIds();
  return `<div class="j3" role="group" aria-label="${escapeAttr(TX('ui.j3-title'))}"><b>${escapeHtml(TX('ui.j3-title'))}</b><ol>${JOURNEY3.map(p=>{ const c = p[side], d = defs[c]; if(!d) return ''; const m = c === id || met.has(c);
    return `<li class="${m ? '' : 'j3-unmet'}"><button type="button" data-j3="${c}"${c === id ? ' aria-current="true"' : ''}${m && c !== id ? '' : ' disabled'} aria-label="${escapeAttr(m ? d.name : TX('ui.j3-unmet'))}">${cardIcoHTML(m ? d : Object.assign({}, d, {name: ''}), true)}</button><span>${escapeHtml(m ? TX('ui.j3-' + c) : TX('ui.j3-unmet'))}</span></li>`; }).join('')}</ol></div>`;
}
function collNextHTML(c){ return `<span>${escapeHtml(TX('ui.col-level', {n: c.level}))}</span> · <span>${escapeHtml(TX('ui.col-next', {n: c.next - c.score, m: c.level + 1}))}</span>`; }
__bwLateIn.appl01=1;
