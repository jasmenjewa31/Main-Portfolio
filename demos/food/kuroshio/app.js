(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.querySelector('.atmosphere');
  const ctx = canvas.getContext('2d', { alpha: true });
  let width = 0, height = 0, dpr = 1, frame = 0, scrollY = 0;
  const motes = [];
  const pointer = { x: innerWidth * .72, y: innerHeight * .45, vx: 0, vy: 0, tx: innerWidth * .72, ty: innerHeight * .45 };
  const cursor = document.querySelector('.cursor');

  function resizeCanvas() {
    width = innerWidth; height = innerHeight; dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(54, Math.max(24, Math.round(width / 25)));
    motes.length = 0;
    for (let i = 0; i < count; i++) motes.push({ x: Math.random() * width, y: Math.random() * height, r: 40 + Math.random() * 125, phase: Math.random() * 6.28, drift: .12 + Math.random() * .28 });
  }
  function drawAtmosphere() {
    if (reducedMotion.matches || document.hidden) { frame = 0; return; }
    ctx.clearRect(0, 0, width, height);
    const scrollMix = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
    const ember = `rgba(164, ${Math.round(83 + 22 * scrollMix)}, 48, .105)`;
    const indigo = 'rgba(79, 78, 145, .105)';
    pointer.x += (pointer.tx - pointer.x) * .012; pointer.y += (pointer.ty - pointer.y) * .012;
    const speed = Math.min(1, Math.hypot(pointer.vx, pointer.vy) / 38);
    for (const p of motes) {
      p.phase += .004 * p.drift;
      p.x += Math.sin(p.phase) * p.drift * 1.7 + pointer.vx * .0018;
      p.y -= p.drift * .48;
      if (p.y < -p.r) { p.y = height + p.r; p.x = Math.random() * width; }
      if (p.x < -p.r) p.x = width + p.r;
      if (p.x > width + p.r) p.x = -p.r;
      const dx = p.x - pointer.x, dy = p.y - pointer.y, dist = Math.hypot(dx, dy);
      if (dist < 280) { p.x += dx / (dist + 1) * speed * 2.3; p.y += dy / (dist + 1) * speed * 1.7; }
      const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      gradient.addColorStop(0, scrollMix > .38 ? ember : indigo); gradient.addColorStop(1, 'rgba(20,20,22,0)');
      ctx.fillStyle = gradient; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    pointer.vx *= .94; pointer.vy *= .94;
    frame = requestAnimationFrame(drawAtmosphere);
  }
  function restartCanvas() { if (frame) cancelAnimationFrame(frame); frame = 0; if (!reducedMotion.matches) frame = requestAnimationFrame(drawAtmosphere); }
  resizeCanvas(); restartCanvas();
  addEventListener('resize', resizeCanvas, { passive: true });
  document.addEventListener('visibilitychange', restartCanvas);
  reducedMotion.addEventListener?.('change', restartCanvas);
  addEventListener('pointermove', e => {
    pointer.vx += e.clientX - pointer.tx; pointer.vy += e.clientY - pointer.ty;
    pointer.tx = e.clientX; pointer.ty = e.clientY;
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) { cursor.style.left = `${e.clientX}px`; cursor.style.top = `${e.clientY}px`; cursor.classList.add('visible'); }
  }, { passive: true });
  document.querySelectorAll('a,button,.dish-card,.craft-card').forEach(el => {
    el.addEventListener('pointerenter', () => {
      if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
      const label = el.matches('[data-open-booking],.book-button,.reserve-large') ? 'BOOK' : el.matches('.dish-card') ? 'TASTE' : 'EXPLORE';
      cursor.classList.add('lens'); cursor.querySelector('span').dataset.label = label;
    });
    el.addEventListener('pointerleave', () => { cursor.classList.remove('lens'); cursor.querySelector('span').removeAttribute('data-label'); });
  });

  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('seen'); revealObserver.unobserve(entry.target); }
  }), { threshold: .12, rootMargin: '0px 0px -30px 0px' });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
  const chapters = [...document.querySelectorAll('.chapter')];
  let scrollQueued = false;
  addEventListener('scroll', () => {
    scrollY = scrollY || window.scrollY;
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollY = window.scrollY;
      const current = chapters.find(section => { const r = section.getBoundingClientRect(); return r.top < innerHeight * .65 && r.bottom > innerHeight * .25; });
      document.body.dataset.atmosphere = current?.dataset.light || 'indigo';
      const story = document.querySelector('.story-visual');
      if (story) {
        const bounds = story.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (innerHeight * .82 - bounds.top) / (innerHeight * .82 + bounds.height * .45)));
        story.classList.toggle('alternate', progress > .47);
        story.style.setProperty('--story-shift', `${(bounds.top - innerHeight * .5) * -.035}px`);
      }
      scrollQueued = false;
    });
  }, { passive: true });

  const menuTabs = [...document.querySelectorAll('.menu-tab')], menuWrap = document.querySelector('.menu-tabs');
  const menuContent = {
    omakase: [
      ['FIRST TIDE · 01','RAW / CURED','Kinmedai, stillwater','Red bream · sudachi kosho · sea grapes','UMAMI','82','https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=850&q=84'],
      ['EMBER · 04','BINCHŌTAN','Wagyu, cedar smoke','A5 striploin · burnt leek · aged tamari','SMOKE','74','https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=850&q=84'],
      ['DEEP CURRENT · 07','CLAY AGED','Kinmedai, clay broth','Shellfish dashi · koji · young ginger','DEPTH','91','https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=850&q=84']
    ],
    kaiseki: [
      ['OPENING · 01','SEASONAL','Mountain greens, first rain','Young bamboo · white miso · sansho','CITRUS','68','https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=850&q=84'],
      ['CLEAR BROTH · 03','CLAY POT','Matsutake, clear dashi','Pine mushroom · sudachi · yuzu leaf','UMAMI','88','https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=850&q=84'],
      ['THE HEARTH · 06','CHARCOAL','Amadai, crisp scales','Sweet fish · kombu butter · ginger','SMOKE','59','https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=850&q=84']
    ],
    botanical: [
      ['GARDEN · 01','RAW / PRESSED','Tomato, morning dew','Heirloom tomato · shiso · ume water','CITRUS','76','https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=850&q=84'],
      ['FERMENT · 04','KOJI AGED','Aubergine, ember skin','White miso · smoked sesame · sansho','SMOKE','63','https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=850&q=84'],
      ['CLOSING · 07','GENTLE HEAT','Pear, cedar and tea','Asian pear · hojicha · wild honey','SWEET','54','https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=850&q=84']
    ]
  };
  const kanji = { omakase: ['一','四','七'], kaiseki: ['一','三','六'], botanical: ['一','四','七'] };
  menuTabs.forEach((tab, index) => tab.addEventListener('click', () => {
    const key = tab.dataset.menu;
    menuTabs.forEach(item => { const active = item === tab; item.classList.toggle('active', active); item.setAttribute('aria-selected', String(active)); });
    menuWrap.dataset.active = String(index);
    menuContent[key].forEach((dish, i) => {
      const card = document.querySelector(`.dish-card[data-dish="${i}"]`);
      const info = card.querySelector('.dish-info');
      card.classList.remove('seen');
      card.querySelector('.dish-image').style.backgroundImage = `linear-gradient(0deg,#14141655,transparent),url('${dish[6]}')`;
      info.querySelector('.dish-topline span:first-child').textContent = dish[0];
      info.querySelector('.dish-topline span:last-child').textContent = dish[1];
      info.querySelector('h3').textContent = dish[2]; info.querySelector('p').textContent = dish[3];
      info.querySelector('.flavour span:first-child').textContent = dish[4]; info.querySelector('.flavour span:last-child').textContent = dish[5];
      info.querySelector('.flavour i').style.setProperty('--fill', `${dish[5]}%`);
      card.querySelector('.dish-number').textContent = kanji[key][i];
      requestAnimationFrame(() => card.classList.add('seen'));
    });
  }));
  menuTabs.forEach((tab, index) => tab.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); menuTabs[(index + (e.key === 'ArrowRight' ? 1 : 2)) % 3].focus(); menuTabs[(index + (e.key === 'ArrowRight' ? 1 : 2)) % 3].click(); }
  }));

  document.querySelectorAll('.seat-option').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.seat-option').forEach(option => { option.classList.toggle('active', option === button); option.setAttribute('aria-pressed', String(option === button)); });
    document.querySelector('[name="seat"]').value = button.dataset.seat;
  }));
  const dialog = document.querySelector('.booking-dialog'), closeButton = document.querySelector('.dialog-close');
  document.querySelectorAll('[data-open-booking]').forEach(button => button.addEventListener('click', e => {
    e.preventDefault(); const chosen = document.querySelector('.seat-option.active')?.dataset.seat || 'Chef’s counter';
    document.querySelector('[name="seat"]').value = chosen;
    const dateInput = document.querySelector('[name="date"]');
    const today = new Date(); dateInput.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
    if (!dialog.open) dialog.showModal();
    setTimeout(() => dialog.querySelector('[name="name"]').focus(), 20);
  }));
  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && dialog.open) dialog.close(); });
  document.querySelector('#reservation-form').addEventListener('submit', e => {
    e.preventDefault();
    if (!e.currentTarget.reportValidity()) return;
    const success = e.currentTarget.querySelector('.form-success');
    success.hidden = false; success.focus?.();
    e.currentTarget.querySelector('button[type="submit"]').textContent = 'Request prepared';
  });

  const track = document.querySelector('.craft-track');
  document.querySelectorAll('.gallery-arrow').forEach(button => button.addEventListener('click', () => {
    const card = track.querySelector('.craft-card'); track.scrollBy({ left: Number(button.dataset.direction) * (card.getBoundingClientRect().width + 18), behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  }));
  const navToggle = document.querySelector('.menu-toggle'), nav = document.querySelector('.primary-nav');
  navToggle.addEventListener('click', () => { const open = navToggle.getAttribute('aria-expanded') !== 'true'; navToggle.setAttribute('aria-expanded', String(open)); navToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation'); nav.classList.toggle('open', open); });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { nav.classList.remove('open'); navToggle.setAttribute('aria-expanded','false'); navToggle.setAttribute('aria-label','Open navigation'); }));
})();
