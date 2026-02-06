document.addEventListener('DOMContentLoaded', ()=>{
  // gallery slider logic
  const fileInput = document.getElementById('file-input');
  const slides = document.getElementById('slides');
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const clearBtn = document.getElementById('clear-btn');
  let current = 0;

  function showIndex(i){
    if(!slides) return;
    const imgs = slides.querySelectorAll('img');
    if(imgs.length===0) return;
    imgs.forEach(img=>img.classList.remove('active'));
    current = (i+imgs.length)%imgs.length;
    imgs[current].classList.add('active');
  }

  // try to load server images (if backend running)
  async function loadServerImages(){
    if(!slides) return false;
    try{
      const res = await fetch('/api/images');
      if(!res.ok) return false;
      const items = await res.json();
      if(!items || items.length===0) return false;
      slides.innerHTML = '';
      items.forEach(it=>{
        const img = document.createElement('img');
        img.src = it.filename;
        img.alt = it.original_name || '';
        slides.appendChild(img);
      });
      showIndex(0);
      return true;
    }catch(e){return false}
  }

  if(slides) loadServerImages();

  if(fileInput){
    fileInput.addEventListener('change', async (e)=>{
      const files = Array.from(e.target.files);

      // try server upload first
      try{
        const form = new FormData();
        files.forEach(f=> form.append('images', f));
        const res = await fetch('/api/upload', {method:'POST', body: form});
        if(res.ok){
          // reload server images
          await loadServerImages();
          return;
        }
      }catch(err){ /* fall through to local preview */ }

      // fallback: local preview when no backend
      if(slides){
        files.forEach(file=>{
          const url = URL.createObjectURL(file);
          const img = document.createElement('img');
          img.src = url; img.alt = file.name;
          slides.appendChild(img);
        });
        showIndex(0);
      }
    });
  }

  if(prev) prev.addEventListener('click', ()=> showIndex(current-1));
  if(next) next.addEventListener('click', ()=> showIndex(current+1));
  if(clearBtn) clearBtn.addEventListener('click', async ()=>{
    if(slides) slides.innerHTML=''; current=0; if(fileInput)fileInput.value='';
    // if backend present, re-fetch (which will be empty)
    try{ await loadServerImages(); }catch(e){}
  });

  // keyboard shortcuts
  document.addEventListener('keydown', (e)=>{
    if(e.key==='ArrowLeft') showIndex(current-1);
    if(e.key==='ArrowRight') showIndex(current+1);
  });

  // contact form submit via API (if available)
  const contactForm = document.getElementById('contact-form');
  if(contactForm){
    contactForm.addEventListener('submit', async (ev)=>{
      ev.preventDefault();
      const form = new FormData(contactForm);
      const payload = {name: form.get('name'), email: form.get('email'), message: form.get('message')};
      try{
        const res = await fetch('/api/contact', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)});
        if(res.ok){
          alert('Terima kasih! Pesan terkirim.');
          contactForm.reset();
          return;
        }
      }catch(err){ }
      // fallback behavior
      alert('Terima kasih! (Simulasi lokal — server tidak tersedia)');
      contactForm.reset();
    });
  }

});
