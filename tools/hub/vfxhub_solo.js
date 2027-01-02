// 2027-01-02 (VFXHUB1): the VFX hub frames the Lab with window.name "vx-solo": only the stage shows, and the hub asks it to play.
(function(){
  if(window.name !== 'vx-solo' || !window.FXLAB) return;
  const L = window.FXLAB, d = document.getElementById('fxlDock');
  document.documentElement.classList.add('vx-solo'); document.body.appendChild(d); d.classList.add('is-open'); L.setFrame(document.getElementById('fxlFrame'));
  addEventListener('message', e=>{ const m = e.data; if(e.source !== parent || !m || !m.vx) return;
    L.stop(); if(m.vx !== 'play') return;
    d.classList.add('is-open'); L.setSpeed(m.speed || 1); L.play(m.id, m.key).then(()=> parent.postMessage({vx:'end', id:m.id}, '*')); });
  parent.postMessage({vx:'ready'}, '*');
})();
