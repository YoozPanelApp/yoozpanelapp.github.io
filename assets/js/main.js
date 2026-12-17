(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const fa = n => n.toLocaleString('fa-IR', {useGrouping: false});
  const pad = n => fa(n).padStart(2, '۰');

  /* ---------- device thickness (stacked layers) ---------- */
  $$('.device .edges').forEach(box => {
    for (let z = 1; z <= 14; z++) {
      const e = document.createElement('div');
      e.className = 'edge'; e.style.setProperty('--z', z);
      box.appendChild(e);
    }
  });

  /* ---------- header / progress / dock ---------- */
  const header = $('#header'), progress = $('#progress'), dock = $('#dock');
  const heroCta = $('#heroCta'), mainCta = $('#mainCta');
  let heroVisible = true, ctaVisible = false;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('scrolled', y > 20);
    progress.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  };
  addEventListener('scroll', onScroll, {passive: true}); onScroll();
  const dockIO = new IntersectionObserver(es => {
    es.forEach(e => { if (e.target === heroCta) heroVisible = e.isIntersecting; else ctaVisible = e.isIntersecting; });
    dock.classList.toggle('show', !heroVisible && !ctaVisible);
  });
  dockIO.observe(heroCta); dockIO.observe(mainCta);

  /* ---------- mobile menu ---------- */
  const burger = $('#burger');
  const setMenu = open => { document.body.classList.toggle('menu-open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('#sheet a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- active nav link ---------- */
  const links = $$('.nav-links a');
  const navIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), {rootMargin: '-45% 0px -50% 0px'});
  ['features', 'android', 'windows', 'how', 'pricing', 'faq'].forEach(id => navIO.observe(document.getElementById(id)));

  /* ---------- hero device tilt ---------- */
  const stage = $('#stage'), tilt = $('#tilt');
  if (fine && !reduce) {
    let raf;
    addEventListener('pointermove', e => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
        tilt.style.setProperty('--ry', `${-20 + x * 26}deg`);
        tilt.style.setProperty('--rx', `${6 - y * 14}deg`);
      });
    });
  }

  /* ---------- interactive connect demo ---------- */
  const app = $('#app'), pwr = $('#pwr'), stTxt = $('#stTxt'), stSub = $('#stSub'), hint = $('#hint');
  let state = 'off', t0 = 0, clock, pending;
  const tick = () => {
    const s = Math.floor((Date.now() - t0) / 1000);
    stSub.textContent = `مدت اتصال ${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  };
  function setState(next) {
    state = next;
    app.classList.toggle('connecting', next === 'connecting');
    app.classList.toggle('on', next === 'on');
    stage.classList.toggle('on', next === 'on');
    pwr.setAttribute('aria-pressed', next !== 'off');
    pwr.setAttribute('aria-label', next === 'off' ? 'اتصال' : 'قطع اتصال');
    clearInterval(clock); clearTimeout(pending);
    if (next === 'off') { stTxt.textContent = 'قطع'; stSub.textContent = 'برای اتصال، دکمه را لمس کنید'; }
    if (next === 'connecting') {
      stTxt.textContent = 'در حال اتصال…'; stSub.textContent = 'یافتن سریع‌ترین سرور';
      pending = setTimeout(() => setState('on'), 1600);
    }
    if (next === 'on') { stTxt.textContent = 'متصل'; t0 = Date.now(); tick(); clock = setInterval(tick, 1000); }
  }
  pwr.addEventListener('click', () => {
    hint.style.opacity = 0;
    setState(state === 'off' ? 'connecting' : 'off');
  });

  /* ---------- server latency viz ---------- */
  const srvs = $$('#servers .srv');
  function shuffle() {
    const ms = srvs.map(() => 40 + Math.round(Math.random() * 180));
    const best = ms.indexOf(Math.min(...ms));
    srvs.forEach((s, i) => {
      s.classList.toggle('win', i === best);
      $('.ms', s).textContent = fa(ms[i]) + ' ms';
      $('.meter i', s).style.width = Math.max(12, 100 - (ms[i] - 40) / 2) + '%';
    });
  }
  shuffle();
  if (!reduce) setInterval(shuffle, 2600);

  /* ---------- split-route switch ---------- */
  const sw = $('#irSwitch'), route = $('#route');
  sw.addEventListener('click', () => {
    const on = sw.getAttribute('aria-checked') !== 'true';
    sw.setAttribute('aria-checked', on);
    route.classList.toggle('off', !on);
  });

  /* ---------- bento spotlight ---------- */
  $$('.cell').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px');
    c.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  /* ---------- sticky story ---------- */
  const steps = $$('.step'), shots = $$('#storyScreen img'), storyTilt = $('#storyTilt');
  const angles = [[4, 14], [2, -12], [6, 10]];
  const storyIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const i = +e.target.dataset.shot;
    steps.forEach((s, k) => s.classList.toggle('active', k === i));
    shots.forEach((s, k) => s.classList.toggle('show', k === i));
    storyTilt.style.setProperty('--rx', angles[i][0] + 'deg');
    storyTilt.style.setProperty('--ry', angles[i][1] + 'deg');
  }), {rootMargin: '-45% 0px -45% 0px'});
  steps.forEach(s => storyIO.observe(s));

  /* ---------- FAQ accordion ---------- */
  $$('#faqList .qa').forEach(qa => {
    const b = $('button', qa);
    b.addEventListener('click', () => {
      const open = !qa.classList.contains('open');
      qa.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
    });
  });

  /* ---------- marquee (duplicate for seamless loop) ---------- */
  const mq = $('#marquee');
  mq.innerHTML += mq.innerHTML;

  /* ---------- reveal on scroll ---------- */
  const rvIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; el.classList.add('in'); rvIO.unobserve(el);
    setTimeout(() => { el.classList.remove('rv'); el.style.transitionDelay = ''; }, 1400);
  }), {threshold: .12, rootMargin: '0px 0px -40px 0px'});
  $$('.rv').forEach(el => {
    const sib = [...el.parentElement.children].filter(n => n.classList.contains('rv'));
    el.style.transitionDelay = Math.min(sib.indexOf(el), 5) * 80 + 'ms';
    rvIO.observe(el);
  });

  /* ---------- platform (android / windows) screenshot tabs ---------- */
  $$('[data-plat]').forEach((box, n) => {
    const tabs = $$('.plat-tabs button', box), imgs = $$('.shots img', box);
    let cur = 0, timer;
    const go = i => {
      cur = i;
      tabs.forEach((t, k) => t.setAttribute('aria-selected', k === i));
      imgs.forEach((im, k) => im.classList.toggle('show', k === i));
    };
    const auto = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go((cur + 1) % imgs.length), 4500 + n * 700); };
    tabs.forEach((t, k) => t.addEventListener('click', () => { go(k); auto(); }));
    auto();
  });

  /* ---------- on Windows, make the Windows download the primary hero button ---------- */
  if (/Windows/i.test(navigator.userAgent)) {
    const a = $('#heroCta'), w = $('#heroWin');
    a.classList.replace('btn-primary', 'btn-secondary');
    w.classList.replace('btn-secondary', 'btn-primary');
    a.parentNode.insertBefore(w, a);
  }

  $('#yr').textContent = fa(new Date().getFullYear());
})();
