document.getElementById('year').textContent = new Date().getFullYear();

// same particle background as the homepage (drawn once if the visitor prefers reduced motion)
(function(){
  const canvas = document.getElementById('bgCanvas');
  const ctx = canvas.getContext('2d');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h;
  function resize(){ w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
  window.addEventListener('resize', resize);
  resize();
  const COUNT = Math.min(70, Math.floor((w * h) / 22000));
  const particles = Array.from({length: COUNT}, () => ({
    x: Math.random() * w, y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35
  }));
  function step(){
    ctx.clearRect(0, 0, w, h);
    for(const p of particles){
      p.x += p.vx; p.y += p.vy;
      if(p.x < 0 || p.x > w) p.vx *= -1;
      if(p.y < 0 || p.y > h) p.vy *= -1;
    }
    for(let i = 0; i < particles.length; i++){
      for(let j = i + 1; j < particles.length; j++){
        const a = particles[i], b = particles[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if(dist < 150){
          ctx.strokeStyle = `rgba(47,164,255,${0.16 * (1 - dist / 150)})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for(const p of particles){
      ctx.fillStyle = 'rgba(56,224,255,0.55)';
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    if(!still) requestAnimationFrame(step);
  }
  step();
})();

// mobile nav toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
navToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', open);
});
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

// Gallery: figures with data-base="path/without-extension" load the image automatically
// if the file exists (webp, png, jpg). If not, the "coming soon" placeholder stays.
document.querySelectorAll('.shot[data-base]').forEach(fig => {
  const exts = ['webp', 'png', 'jpg', 'jpeg'];
  (function tryNext(i){
    if(i >= exts.length) return;
    const img = new Image();
    img.onload = () => {
      img.alt = fig.dataset.alt || '';
      img.loading = 'lazy';
      fig.querySelector('.shot-frame').replaceChildren(img);
      fig.classList.add('has-img');
    };
    img.onerror = () => tryNext(i + 1);
    img.src = fig.dataset.base + '.' + exts[i];
  })(0);
});

// click a screenshot to view it larger
const box = document.createElement('div');
box.className = 'lightbox';
box.innerHTML = '<img alt="">';
document.body.appendChild(box);
document.addEventListener('click', e => {
  const frame = e.target.closest('.shot.has-img .shot-frame');
  if(frame){
    const src = frame.querySelector('img');
    box.querySelector('img').src = src.src;
    box.querySelector('img').alt = src.alt;
    box.classList.add('open');
  }else if(box.classList.contains('open')){
    box.classList.remove('open');
  }
});
document.addEventListener('keydown', e => { if(e.key === 'Escape') box.classList.remove('open'); });
