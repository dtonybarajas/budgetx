// Movement only: without this file (or with "reduce motion") the page is complete and still.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const all = (s) => [...document.querySelectorAll(s)];

  // Each block comes in once, as it reaches the screen.
  const blocks = all('.what h2,.what p,.f h2,.f p,.pic,.more h2,.more li,.plans h2,.plans>p,tbody tr,.plans small,.faq h2,.faq dt,.faq dd,.end h2,.end p,.end .btn');
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('on'); seen.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  for (const b of blocks) {
    b.classList.add('rv');
    if (b.matches('.more li,tbody tr')) b.style.setProperty('--d', [...b.parentNode.children].indexOf(b) % 6 * 0.08 + 's');
    seen.observe(b);
  }

  // The phones of the cover part a little, and each screenshot goes up inside its panel to show the rest of the screen.
  const [front, back] = all('.shots .shot'), panels = all('.pic');
  let due = false;
  const move = () => {
    due = false;
    if (calm.matches) return;
    const y = Math.min(scrollY, innerHeight * 1.2);
    front.style.translate = `0 ${-y * 0.05}px`;
    back.style.translate = `0 ${-y * 0.16}px`;
    for (const p of panels) {
      const box = p.getBoundingClientRect(), shot = p.firstElementChild;
      if (box.bottom < 0 || box.top > innerHeight) continue;
      const at = Math.min(1, Math.max(0, (innerHeight * 0.55 - box.top) / (innerHeight * 0.6)));
      const hidden = Math.max(0, shot.offsetHeight - p.clientHeight + 88);
      shot.style.translate = `0 ${-hidden * at}px`;
    }
  };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(move); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  addEventListener('load', ask);

  // The phone in front goes through three real screens, like a thumb would. It stops under the cursor and while out of sight; a tap goes to the next.
  const hero = document.querySelector('.hero'), stage = hero.querySelector('.shots'), slides = hero.querySelector('.slides');
  let screen = 0, held = false, inView = true;
  const next = () => { screen = (screen + 1) % slides.children.length; slides.style.transform = `translateX(${-100 * screen}%)`; };
  front.addEventListener('click', next);
  front.addEventListener('pointerenter', (e) => { held = e.pointerType === 'mouse'; });
  front.addEventListener('pointerleave', () => { held = false; });
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }).observe(stage);
  setInterval(() => { if (!held && inView && !document.hidden && !calm.matches) next(); }, 3400);

  // With a mouse, the phones turn a little towards it.
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || calm.matches || !matchMedia('(hover: hover)').matches) return;
    stage.style.setProperty('--ry', (e.clientX / innerWidth - 0.5) * 14 + 'deg');
    stage.style.setProperty('--rx', (0.5 - e.clientY / innerHeight) * 9 + 'deg');
  });
  hero.addEventListener('pointerleave', () => { stage.style.setProperty('--ry', '0deg'); stage.style.setProperty('--rx', '0deg'); });

  // A coin falls into the piggy bank when it is seen, and with every tap.
  const pig = document.querySelector('.pig');
  const coin = () => { if (calm.matches) return; pig.classList.remove('go'); void pig.offsetWidth; pig.classList.add('go'); };
  pig.addEventListener('click', coin);
  new IntersectionObserver((entries, self) => {
    if (entries.some((e) => e.isIntersecting)) { self.disconnect(); setTimeout(coin, 350); setTimeout(coin, 1500); setTimeout(coin, 2650); }
  }, { threshold: 0.8 }).observe(pig);
}
