/* ============================================================
   SHABEELAY — booking flow
   Steps: 1 dates+guests · 2 available rooms · 3 guest details ·
   4 confirmation w/ reference. Client-side, localStorage.
   Renders into #flow. Reads URL params (in,out,guests,room,step).
   ============================================================ */
(function () {
  'use strict';
  const D = document;
  const flow = D.getElementById('flow');
  if (!flow) return;

  const STEPS = ['Dates', 'Rooms', 'Details', 'Confirmation'];
  const state = {
    checkin: '', checkout: '', guests: 2,
    roomId: null, guest: {}, ref: null, step: 1
  };

  // ---- helpers --------------------------------------------------
  const qs = window.SHB_QS || new URLSearchParams(location.search);
  const iso = d => d.toISOString().slice(0, 10);
  const todayISO = iso(new Date());
  function nightsBetween(a, b) {
    const d = (new Date(b) - new Date(a)) / 86400000;
    return d > 0 ? Math.round(d) : 0;
  }
  function prettyDate(s) {
    if (!s) return '—';
    return new Date(s + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function ph(room) {
    return `<div class="ph"><span class="ph-tag">Artist&rsquo;s impression</span><span class="ph-dome"></span><span class="ph-label">${room.name}</span></div>`;
  }
  function mediaFor(room) {
    return room.img ? `<img src="${room.img}" alt="${room.name}" loading="lazy">` : ph(room);
  }
  function priceTag(room) {
    return `<span class="price-amt" data-etb="${room.etb}" data-usd="${room.usd}">${SHB.fmtPrice(room.etb)}</span>`;
  }

  // ---- seed from URL / defaults --------------------------------
  (function seed() {
    const t = new Date();
    const dIn = new Date(t); dIn.setDate(dIn.getDate() + 14);
    const dOut = new Date(t); dOut.setDate(dOut.getDate() + 16);
    state.checkin = qs.get('in') || iso(dIn);
    state.checkout = qs.get('out') || iso(dOut);
    state.guests = +(qs.get('guests') || 2);
    state.roomId = qs.get('room') || null;
    state.step = state.roomId ? 3 : (+(qs.get('step') || 1));
    if (state.step < 1 || state.step > 4) state.step = 1;
  })();

  // ============================================================
  // SCAFFOLD
  // ============================================================
  flow.innerHTML = `
    <div class="steps" id="steps">
      ${STEPS.map((s, i) => `<div class="st" data-step="${i + 1}"><span class="dot">${i + 1}</span><span>${s}</span></div>`).join('')}
    </div>
    <div class="book-cols">
      <div>
        <div class="step-panel" id="p1"></div>
        <div class="step-panel" id="p2"></div>
        <div class="step-panel" id="p3"></div>
        <div class="step-panel" id="p4"></div>
      </div>
      <aside id="summary-wrap"></aside>
    </div>`;

  const panels = { 1: D.getElementById('p1'), 2: D.getElementById('p2'), 3: D.getElementById('p3'), 4: D.getElementById('p4') };

  // ============================================================
  // STEP 1 — dates & guests
  // ============================================================
  function renderStep1() {
    panels[1].innerHTML = `
      <span class="eyebrow"><span class="num">01</span> When will you arrive</span>
      <h2 class="h-md mt-s">Choose your dates.</h2>
      <p class="lead mt-s">Tell us when, and for how many. We&rsquo;ll show you the rooms open across the highland sky for those nights.</p>
      <div class="form-grid mt-m">
        <div class="field"><label>Arrival</label><input type="date" id="f-in" value="${state.checkin}" min="${todayISO}"><div class="err"></div></div>
        <div class="field"><label>Departure</label><input type="date" id="f-out" value="${state.checkout}" min="${state.checkin}"><div class="err"></div></div>
        <div class="field full"><label>Guests</label>
          <select id="f-guests">
            ${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${n === state.guests ? 'selected' : ''}>${n} guest${n > 1 ? 's' : ''}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="step-nav">
        <span></span>
        <a class="btn gold" id="to2" data-cursor>See available rooms <span class="ar">&rarr;</span></a>
      </div>`;
    const fin = panels[1].querySelector('#f-in');
    const fout = panels[1].querySelector('#f-out');
    fin.addEventListener('change', () => { fout.min = fin.value; });
    panels[1].querySelector('#to2').addEventListener('click', () => {
      state.checkin = fin.value; state.checkout = fout.value;
      state.guests = +panels[1].querySelector('#f-guests').value;
      const errIn = panels[1].querySelectorAll('.err')[0];
      const errOut = panels[1].querySelectorAll('.err')[1];
      errIn.textContent = ''; errOut.textContent = '';
      if (!state.checkin) { errIn.textContent = 'Please choose an arrival date.'; return; }
      if (nightsBetween(state.checkin, state.checkout) < 1) { errOut.textContent = 'Departure must be after arrival.'; return; }
      go(2);
    });
  }

  // ============================================================
  // STEP 2 — available rooms
  // ============================================================
  function renderStep2() {
    const n = nightsBetween(state.checkin, state.checkout);
    const avail = SHB.ROOMS.filter(r => r.sleeps >= state.guests);
    const rows = avail.map(r => `
      <div class="avail-row">
        <div class="media">${mediaFor(r)}</div>
        <div>
          <div class="tier" style="position:static;display:inline-block;background:none;color:var(--ochre);padding:0;font-size:11px;letter-spacing:2px">${r.tier}</div>
          <h3>${r.name}</h3>
          <div class="meta">Sleeps ${r.sleeps} &middot; ${r.beds} &middot; ${r.size}&nbsp;m² &middot; ${r.view}</div>
          <p class="meta" style="margin-top:8px;max-width:46ch">${r.short}</p>
        </div>
        <div class="pricing">
          <div class="amt"><span class="price-amt" data-etb="${r.etb}" data-usd="${r.usd}">${SHB.fmtPrice(r.etb)}</span></div>
          <div class="per">per night</div>
          <div class="total">${n} night${n > 1 ? 's' : ''} &middot; <span class="price-amt" data-etb="${r.etb * n}" data-usd="${r.usd * n}">${SHB.fmtPrice(r.etb * n)}</span></div>
          <a class="btn gold sm" style="margin-top:12px" data-pick="${r.id}" data-cursor>Select</a>
        </div>
      </div>`).join('');
    panels[2].innerHTML = `
      <span class="eyebrow"><span class="num">02</span> ${prettyDate(state.checkin)} &ndash; ${prettyDate(state.checkout)} &middot; ${n} night${n > 1 ? 's' : ''}</span>
      <h2 class="h-md mt-s">Rooms open for your stay.</h2>
      ${avail.length ? '' : '<div class="notice">No room sleeps that many guests — try the Medemer Family Aqal for up to five, or split across rooms.</div>'}
      <div class="avail-list mt-m">${rows}</div>
      <div class="step-nav">
        <a class="btn back" id="back1" data-cursor>&larr; Change dates</a>
        <span></span>
      </div>`;
    panels[2].querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => {
      state.roomId = b.getAttribute('data-pick'); go(3);
    }));
    panels[2].querySelector('#back1').addEventListener('click', () => go(1));
  }

  // ============================================================
  // STEP 3 — guest details
  // ============================================================
  function renderStep3() {
    if (!state.roomId) { go(2); return; }
    const g = state.guest;
    panels[3].innerHTML = `
      <span class="eyebrow"><span class="num">03</span> Almost there</span>
      <h2 class="h-md mt-s">Your details.</h2>
      <p class="lead mt-s">So we can hold the room and greet you by name on arrival.</p>
      <div class="form-grid mt-m">
        <div class="field"><label>First name</label><input id="g-first" value="${g.first || ''}"><div class="err"></div></div>
        <div class="field"><label>Last name</label><input id="g-last" value="${g.last || ''}"><div class="err"></div></div>
        <div class="field"><label>Email</label><input id="g-email" type="email" value="${g.email || ''}"><div class="err"></div></div>
        <div class="field"><label>Phone</label><input id="g-phone" value="${g.phone || ''}"><div class="err"></div></div>
        <div class="field full"><label>Country</label><input id="g-country" value="${g.country || ''}"><div class="err"></div></div>
        <div class="field full"><label>Anything we should know? (optional)</label><textarea id="g-notes" rows="3">${g.notes || ''}</textarea></div>
      </div>
      <div class="step-nav">
        <a class="btn back" id="back2" data-cursor>&larr; Back to rooms</a>
        <a class="btn gold" id="confirm" data-cursor>Confirm reservation <span class="ar">&rarr;</span></a>
      </div>`;
    panels[3].querySelector('#back2').addEventListener('click', () => go(2));
    panels[3].querySelector('#confirm').addEventListener('click', submit);
  }

  function submit() {
    const get = id => panels[3].querySelector(id);
    const fields = [
      ['#g-first', 'first', v => v.trim().length > 0, 'Please enter your first name.'],
      ['#g-last', 'last', v => v.trim().length > 0, 'Please enter your last name.'],
      ['#g-email', 'email', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Please enter a valid email.'],
      ['#g-phone', 'phone', v => v.trim().length >= 6, 'Please enter a phone number.'],
      ['#g-country', 'country', v => v.trim().length > 0, 'Please enter your country.']
    ];
    let ok = true;
    fields.forEach(([sel, key, test, msg]) => {
      const el = get(sel); const wrap = el.closest('.field'); const err = wrap.querySelector('.err');
      const val = el.value;
      if (!test(val)) { ok = false; wrap.classList.add('invalid'); err.textContent = msg; }
      else { wrap.classList.remove('invalid'); err.textContent = ''; state.guest[key] = val.trim(); }
    });
    state.guest.notes = get('#g-notes').value.trim();
    if (!ok) return;
    state.ref = 'SHB-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    persist();
    go(4);
  }

  function persist() {
    const room = SHB.roomById(state.roomId);
    const n = nightsBetween(state.checkin, state.checkout);
    const cur = SHB.getCurrency();
    const record = {
      ref: state.ref, room: room.name, roomId: room.id,
      checkin: state.checkin, checkout: state.checkout, nights: n, guests: state.guests,
      guest: state.guest, currency: cur, total: SHB.priceOf(room, cur) * n,
      created: new Date().toISOString()
    };
    let all = [];
    try { all = JSON.parse(localStorage.getItem('shb_bookings') || '[]'); } catch (e) {}
    all.unshift(record);
    localStorage.setItem('shb_bookings', JSON.stringify(all));
  }

  // ============================================================
  // STEP 4 — confirmation
  // ============================================================
  function renderStep4() {
    const room = SHB.roomById(state.roomId);
    const n = nightsBetween(state.checkin, state.checkout);
    const total = `<span class="price-amt" data-etb="${room.etb * n}" data-usd="${room.usd * n}">${SHB.fmtPrice(room.etb * n)}</span>`;
    panels[4].innerHTML = `
      <div class="confirm">
        <div class="ticket">
          <div class="ticket-top">
            <svg class="seal" viewBox="0 0 56 60" aria-hidden="true">
              <text x="28" y="46" text-anchor="middle" font-family="Fraunces,serif" font-weight="500" font-size="56" fill="currentColor">S</text>
              <g fill="#C8973C"><ellipse cx="38" cy="16" rx="3.4" ry="2.2" transform="rotate(-18 38 16)"/><ellipse cx="20" cy="46" rx="3.4" ry="2.2" transform="rotate(-18 20 46)"/></g>
            </svg>
            <span class="eyebrow"><span class="num">04</span> Reserved</span>
            <h2 class="h-md mt-s">${state.guest.first}, your stay is held.</h2>
            <p class="ticket-note">We&rsquo;ve emailed your confirmation to <strong>${state.guest.email}</strong>. Bring this reference when you arrive — we&rsquo;ll be expecting you under the highland sky.</p>
          </div>
          <div class="perf" aria-hidden="true"></div>
          <div class="ticket-body">
            <div class="ref-hero">
              <span class="l">Booking reference</span>
              <span class="ref serif">${state.ref}</span>
            </div>
            <div class="tk-grid">
              <div class="tk-cell"><span class="k">Room</span><span class="v">${room.name}</span></div>
              <div class="tk-cell"><span class="k">Guests</span><span class="v">${state.guests}</span></div>
              <div class="tk-cell"><span class="k">Arrival</span><span class="v">${prettyDate(state.checkin)}</span></div>
              <div class="tk-cell"><span class="k">Departure</span><span class="v">${prettyDate(state.checkout)}</span></div>
              <div class="tk-cell"><span class="k">Stay</span><span class="v">${n} night${n > 1 ? 's' : ''}</span></div>
              <div class="tk-cell"><span class="k">Total</span><span class="v price">${total}</span></div>
            </div>
          </div>
        </div>
        <div class="step-nav" style="justify-content:center">
          <a class="btn" href="index.html" data-cursor>Back to home</a>
          <a class="btn gold" href="stay.html" data-cursor>Browse more rooms</a>
        </div>
      </div>`;
  }

  // ============================================================
  // SUMMARY (sticky aside) — hidden on step 1 & 4
  // ============================================================
  function renderSummary() {
    const wrap = D.getElementById('summary-wrap');
    if (state.step === 1 || state.step === 4) { wrap.innerHTML = ''; return; }
    const room = SHB.roomById(state.roomId);
    const n = nightsBetween(state.checkin, state.checkout);
    wrap.innerHTML = `
      <div class="summary">
        <h4>Your stay</h4>
        <div class="line"><span class="k">Arrival</span><span>${prettyDate(state.checkin)}</span></div>
        <div class="line"><span class="k">Departure</span><span>${prettyDate(state.checkout)}</span></div>
        <div class="line"><span class="k">Guests</span><span>${state.guests}</span></div>
        ${room ? `<div class="line"><span class="k">Room</span><span>${room.name}</span></div>` : ''}
        ${room ? `<div class="line"><span class="k">${SHB.fmtPrice(room.etb)} <span style="font-size:11px">/night</span> · ${n}n</span><span></span></div>` : ''}
        <div class="total"><span>${room ? 'Total' : 'From'}</span><span class="amt">${room
          ? `<span class="price-amt" data-etb="${room.etb * n}" data-usd="${room.usd * n}">${SHB.fmtPrice(room.etb * n)}</span>`
          : `<span class="price-amt" data-etb="${SHB.ROOMS[0].etb}" data-usd="${SHB.ROOMS[0].usd}">${SHB.fmtPrice(SHB.ROOMS[0].etb)}</span>`}</span></div>
      </div>`;
  }

  // ============================================================
  // ROUTER
  // ============================================================
  function paintSteps() {
    D.querySelectorAll('#steps .st').forEach(el => {
      const s = +el.getAttribute('data-step');
      el.classList.toggle('active', s === state.step);
      el.classList.toggle('done', s < state.step);
    });
  }
  function go(step) {
    state.step = step;
    if (step === 1) renderStep1();
    if (step === 2) renderStep2();
    if (step === 3) renderStep3();
    if (step === 4) renderStep4();
    Object.keys(panels).forEach(k => panels[k].classList.toggle('active', +k === step));
    renderSummary();
    paintSteps();
    if (window.SHB_applyCur) window.SHB_applyCur();
    // re-apply currency to freshly rendered nodes
    window.dispatchEvent(new CustomEvent('shb:currency', { detail: { currency: SHB.getCurrency() } }));
    document.querySelectorAll('.price-amt').forEach(el => {
      const cur = SHB.getCurrency();
      el.textContent = SHB.fmtPrice(cur === 'USD' ? +el.dataset.usd : +el.dataset.etb, cur);
    });
    window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
  }
  function reduceMotion() { return window.matchMedia('(prefers-reduced-motion:reduce)').matches; }

  // keep prices fresh when currency changes mid-flow
  window.addEventListener('shb:currency', () => {
    const cur = SHB.getCurrency();
    document.querySelectorAll('#flow .price-amt').forEach(el => {
      el.textContent = SHB.fmtPrice(cur === 'USD' ? +el.dataset.usd : +el.dataset.etb, cur);
    });
  });

  go(state.step);
})();
