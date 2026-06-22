/* ============================================================
   SHABEELAY — shared chrome + interactions
   Injects nav, footer. Handles cursor, reveal, parallax,
   currency, mobile drawer, horizontal scroll.
   No framework, works from file://
   ============================================================ */
(function () {
  'use strict';
  const D = document, W = window;
  const reduce = W.matchMedia('(prefers-reduced-motion:reduce)').matches;

  // --- emblem (refined, abstracted leopard mark) ---------------
  const EMBLEM = (cls) => `<svg class="${cls||''}" viewBox="0 0 56 60" aria-hidden="true">
    <text x="28" y="46" text-anchor="middle" font-family="Fraunces,serif" font-weight="500" font-size="56" fill="currentColor">S</text>
    <g fill="#C8973C"><ellipse cx="38" cy="16" rx="3.4" ry="2.2" transform="rotate(-18 38 16)"/><ellipse cx="20" cy="46" rx="3.4" ry="2.2" transform="rotate(-18 20 46)"/></g>
    <g fill="#A85A2E" opacity=".55"><ellipse cx="45" cy="13" rx="2.2" ry="1.4" transform="rotate(-18 45 13)"/><ellipse cx="14" cy="50" rx="2.2" ry="1.4" transform="rotate(-18 14 50)"/></g>
  </svg>`;

  const NAV_ITEMS = [
    ['stay', 'Stay', 'stay.html'],
    ['dining', 'Dining', 'dining.html'],
    ['experiences', 'Experiences', 'experiences.html'],
    ['meetings', 'Meetings', 'meetings.html'],
    ['gallery', 'Gallery', 'gallery.html'],
    ['about', 'About', 'about.html'],
    ['news', 'News', 'news.html']
  ];

  const page = D.body.getAttribute('data-page') || '';
  const hasHero = D.body.hasAttribute('data-hero');

  // ============================================================
  // INJECT NAV
  // ============================================================
  function buildNav() {
    const links = NAV_ITEMS.map(([k, label, href]) =>
      `<a href="${href}" data-cursor class="${k === page ? 'active' : ''}">${label}</a>`).join('');
    const cur = SHB.getCurrency();
    const nav = D.createElement('nav');
    nav.className = 'nav' + (hasHero ? ' translucent' : ' solid');
    nav.id = 'nav';
    nav.innerHTML = `
      <a class="brand" href="index.html" data-cursor aria-label="Shabeelay home">
        ${EMBLEM('em')}<span class="wm">SHABEELAY</span> <span class="wm-sub">RESORT</span>
      </a>
      <div class="nav-links">${links}</div>
      <div class="nav-cta">
        <div class="cur-toggle" role="group" aria-label="Currency">
          <button data-cur="ETB" class="${cur === 'ETB' ? 'active' : ''}" data-cursor>ETB</button>
          <button data-cur="USD" class="${cur === 'USD' ? 'active' : ''}" data-cursor>USD</button>
        </div>
        <a class="book-btn" href="book.html" data-cursor>Book a stay</a>
        <button class="nav-burger" aria-label="Menu" data-cursor><span></span><span></span><span></span></button>
      </div>`;
    D.body.prepend(nav);

    // drawer
    const drawer = D.createElement('div');
    drawer.className = 'drawer';
    drawer.innerHTML =
      NAV_ITEMS.map(([k, label, href]) => `<a href="${href}">${label}</a>`).join('') +
      `<a href="book.html" style="color:var(--ochre)">Book a stay</a>
       <a href="contact.html">Contact</a>
       <div class="d-foot">
         <div class="cur-toggle" role="group" aria-label="Currency">
           <button data-cur="ETB" class="${cur === 'ETB' ? 'active' : ''}">ETB</button>
           <button data-cur="USD" class="${cur === 'USD' ? 'active' : ''}">USD</button>
         </div>
       </div>`;
    D.body.appendChild(drawer);

    const burger = nav.querySelector('.nav-burger');
    burger.addEventListener('click', () => {
      const open = D.body.classList.toggle('drawer-open');
      drawer.classList.toggle('open', open);
    });
    drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      D.body.classList.remove('drawer-open'); drawer.classList.remove('open');
    }));

    // currency toggles
    D.querySelectorAll('[data-cur]').forEach(b => b.addEventListener('click', () => {
      SHB.setCurrency(b.getAttribute('data-cur'));
      applyCurrency();
    }));

    // scroll state
    if (hasHero) {
      const onScroll = () => nav.classList.toggle('solid', W.scrollY > W.innerHeight * 0.6);
      onScroll(); W.addEventListener('scroll', onScroll, { passive: true });
    }
  }

  // ============================================================
  // INJECT FOOTER
  // ============================================================
  function buildFooter() {
    if (D.body.hasAttribute('data-no-footer')) return;
    const f = D.createElement('footer');
    f.className = 'foot';
    f.innerHTML = `
      <div class="wrap">
        <div class="top">
          <div>
            ${EMBLEM('em')}
            <div class="fwm serif">SHABEELAY</div>
            <div class="ftag">Land of the Leopard</div>
            <p class="fabout">A resort where an arid highland is made abundant. Heritage and modern grace, ~29&nbsp;km from Jigjiga, in the Somali Region of Ethiopia.</p>
          </div>
          <div>
            <h5>Discover</h5>
            <a href="stay.html">Rooms &amp; Suites</a>
            <a href="dining.html">Dining</a>
            <a href="experiences.html">Experiences</a>
            <a href="gallery.html">Gallery</a>
            <a href="about.html">The Place</a>
          </div>
          <div>
            <h5>Plan</h5>
            <a href="book.html">Book a stay</a>
            <a href="meetings.html">Meetings &amp; Events</a>
            <a href="contact.html">Contact &amp; Directions</a>
            <a href="news.html">News &amp; Recognition</a>
          </div>
          <div>
            <h5>Reach us</h5>
            <p>~29 km from Jigjiga<br>Somali Region, Ethiopia</p>
            <p><a href="mailto:stay@shabeelay.com">stay@shabeelay.com</a><br><a href="tel:+251000000000">+251 00 000 0000</a></p>
            <div class="langset"><span>English</span><span>አማርኛ</span><span>Soomaali</span><span>العربية</span></div>
          </div>
        </div>
        <div class="bottom">
          <span>&copy; 2026 Shabeelay Resort &middot; A Dine for Generations flagship</span>
          <span>Quiet power. Ancient land, modern grace.</span>
        </div>
      </div>`;
    D.body.appendChild(f);
  }

  // ============================================================
  // CURRENCY — update all price elements on the page
  // ============================================================
  function applyCurrency() {
    const cur = SHB.getCurrency();
    D.querySelectorAll('[data-cur]').forEach(b =>
      b.classList.toggle('active', b.getAttribute('data-cur') === cur));
    D.querySelectorAll('.price-amt').forEach(el => {
      const v = cur === 'USD' ? +el.dataset.usd : +el.dataset.etb;
      el.textContent = SHB.fmtPrice(v, cur);
    });
    W.dispatchEvent(new CustomEvent('shb:currency', { detail: { currency: cur } }));
  }

  // ============================================================
  // CUSTOM CURSOR
  // ============================================================
  function cursor() {
    if (!W.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    const c = D.createElement('div'); c.className = 'cursor';
    const dot = D.createElement('div'); dot.className = 'cursor-dot';
    D.body.append(c, dot);
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    D.addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; });
    (function loop() { cx += (x - cx) * .18; cy += (y - cy) * .18; c.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
    D.addEventListener('mouseover', e => { if (e.target.closest('a,button,[data-cursor],input,select,textarea')) c.classList.add('is-link'); });
    D.addEventListener('mouseout', e => { if (e.target.closest('a,button,[data-cursor],input,select,textarea')) c.classList.remove('is-link'); });
    D.addEventListener('mouseleave', () => D.body.classList.add('cursor-hidden'));
    D.addEventListener('mouseenter', () => D.body.classList.remove('cursor-hidden'));
  }

  // ============================================================
  // REVEAL ON SCROLL
  // ============================================================
  function reveal() {
    const els = D.querySelectorAll('[data-reveal]');
    if (reduce || !('IntersectionObserver' in W)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(e => io.observe(e));
  }

  // ============================================================
  // HERO PARALLAX
  // ============================================================
  function parallax() {
    if (reduce) return;
    const els = D.querySelectorAll('[data-parallax]');
    if (!els.length) return;
    const upd = () => els.forEach(el => {
      const sp = parseFloat(el.getAttribute('data-parallax')) || .15;
      el.style.transform = `translate3d(0,${W.scrollY * sp}px,0)`;
    });
    upd(); W.addEventListener('scroll', upd, { passive: true });
  }

  // ============================================================
  // HORIZONTAL "PARKS" SCROLL (signature moment)
  // ============================================================
  function horizontalScroll() {
    const sec = D.querySelector('.parks');
    if (!sec) return;
    const track = sec.querySelector('.track');
    const mqOK = W.matchMedia('(min-width:821px)').matches;
    if (reduce || !mqOK) { sec.classList.add('no-h'); return; }
    function setH() {
      const dist = track.scrollWidth - W.innerWidth;
      sec.style.height = (W.innerHeight + dist) + 'px';
      sec._dist = dist;
    }
    setH(); W.addEventListener('resize', setH);
    W.addEventListener('scroll', () => {
      const top = sec.offsetTop, dist = sec._dist || 0;
      const p = Math.min(Math.max((W.scrollY - top) / dist, 0), 1);
      track.style.transform = `translate3d(${-p * dist}px,0,0)`;
    }, { passive: true });
  }

  // ============================================================
  // PREFILL helper for forms that read the URL
  // ============================================================
  W.SHB_QS = new URLSearchParams(W.location.search);

  // ============================================================
  // BOOT
  // ============================================================
  function boot() {
    buildNav();
    buildFooter();
    applyCurrency();
    cursor();
    reveal();
    parallax();
    horizontalScroll();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
})();
