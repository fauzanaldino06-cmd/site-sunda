// Simple Angklung interaction using Web Audio API
(function(){
  const audioCtx = new (window.AudioContext||window.webkitAudioContext)();

  function playFreq(freq){
    const now = audioCtx.currentTime;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.45, now+0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now+1.1);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(now); o.stop(now+1.2);
  }

  function attach(){
    const items = document.querySelectorAll('.angklung');
    items.forEach(el=>{
      el.addEventListener('click', ()=>{
        const f = parseFloat(el.dataset.note)||440;
        playFreq(f);
        el.classList.remove('sway');
        // force reflow to restart animation
        void el.offsetWidth;
        el.classList.add('sway');
      });
    });
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', attach);
  else attach();
})();
