/* Siren Harbour Cafe: renders the site from /content/*.json (edited via Sveltia CMS at /admin). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function get(n) { return fetch('content/' + n + '.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(n); return r.json(); }); }

  var ready = Promise.all([get('settings'), get('hours'), get('menu'), get('events'), get('ask-kb'), get('discounts'), get('byo')]).then(function (a) {
    return { settings: a[0], hours: a[1], menu: a[2], specials: a[3], kb: a[4], discounts: a[5], byo: a[6] };
  });

  /* ---- time helpers ---- */
  function fmt(t) { if (!t) return ''; var p = t.split(':'), h = +p[0], m = p[1], ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + m + ' ' + ap; }
  function nowIn(tz) {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'long', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    return { day: o.weekday, mins: (+o.hour % 24) * 60 + (+o.minute) };
  }
  function toMin(t) { var p = t.split(':'); return (+p[0]) * 60 + (+p[1]); }
  function hasHours(hours) { return hours.days.some(function (d) { return !d.closed && d.open && d.close; }); }
  function openStatus(hours) {
    if (!hasHours(hours)) return null; /* hours not announced yet */
    var tz = hours.timezone || 'America/New_York', n = nowIn(tz), days = hours.days;
    var idx = days.findIndex(function (d) { return d.day === n.day; }); if (idx < 0) return null;
    var t = days[idx];
    if (!t.closed && t.open && n.mins >= toMin(t.open) && n.mins < toMin(t.close)) return { open: true, today: t, text: 'Open now until ' + fmt(t.close) };
    if (!t.closed && t.open && n.mins < toMin(t.open)) return { open: false, today: t, text: 'Opens today at ' + fmt(t.open) };
    for (var i = 1; i <= 7; i++) { var d = days[(idx + i) % 7]; if (!d.closed && d.open) return { open: false, today: t, text: 'Closed now. Opens ' + (i === 1 ? 'tomorrow' : d.day) + ' at ' + fmt(d.open) }; }
    return { open: false, today: t, text: 'Closed' };
  }

  window.SHC = { ready: ready, esc: esc, fmt: fmt, openStatus: openStatus, $: $, $$: $$ };

  /* ---- renderers ---- */
  var TAGLABEL = { gf: 'Ask about gluten-free', popular: 'Popular', soon: 'Coming soon', new: 'New' };
  function card(it) {
    var tags = (it.tags || []).map(function (t) { return '<span class="tag ' + esc(t) + '">' + esc(TAGLABEL[t] || t) + '</span>'; }).join('');
    return '<article class="card">' + (it.image ? '<img src="' + esc(it.image) + '" alt="' + esc(it.name) + '" loading="lazy" width="900" height="675">' : '') +
      '<div class="body"><div class="tagrow">' + tags + '</div><h4>' + esc(it.name) + '</h4><p>' + esc(it.desc || '') + '</p></div></article>';
  }
  function renderMenu(menu) {
    $('#menuNote').textContent = menu.note || '';
    $('#menuTabs').innerHTML = menu.sections.map(function (s) { return '<a href="#' + esc(s.id) + '">' + esc(s.title.replace(/ \(.*\)/, '')) + '</a>'; }).join('');
    $('#menuMount').innerHTML = menu.sections.map(function (s) {
      return '<div class="msec" id="' + esc(s.id) + '"><h3>' + esc(s.title) + '</h3>' + (s.blurb ? '<p class="blurb">' + esc(s.blurb) + '</p>' : '') +
        '<div class="cards">' + s.items.map(card).join('') + '</div></div>';
    }).join('');
  }
  function renderFeatured(menu) {
    var m = $('#featuredMount'); if (!m) return;
    var picks = [['bagels', 'Plain'], ['sandwiches', 'Lox & Schmear'], ['coffee', 'Drip Coffee']], out = [];
    picks.forEach(function (p) { var s = menu.sections.filter(function (x) { return x.id === p[0]; })[0]; if (!s) return; var it = s.items.filter(function (i) { return i.name === p[1]; })[0]; if (it) { out.push(it); } });
    m.innerHTML = out.map(function (it) { return card(it); }).join('');
  }
  function renderEvents(ev) {
    if (!$('#eventsMount')) return;
    $('#eventsHead').textContent = ev.heading || 'Special Events'; $('#eventsIntro').textContent = ev.intro || '';
    $('#eventsMount').innerHTML = (ev.items || []).map(function (i) { return '<article class="card"><div class="body"><span class="tag soon">' + esc(i.status || '') + '</span><h4>' + esc(i.title) + '</h4><p>' + esc(i.text) + '</p></div></article>'; }).join('');
  }
  function renderDiscounts(d) {
    if (!$('#discountsMount')) return;
    $('#discountsHead').textContent = d.heading || 'Discounts'; $('#discountsIntro').textContent = d.intro || '';
    $('#discountsMount').innerHTML = (d.items || []).map(function (i) { return '<div class="perk"><span class="tag soon">' + esc(i.status || '') + '</span><h3>' + esc(i.title) + '</h3><p>' + esc(i.text) + '</p></div>'; }).join('');
  }
  function renderHours(h) {
    var st = openStatus(h), today = st && st.today && st.today.day, any = hasHours(h);
    $('#hoursTable tbody').innerHTML = h.days.map(function (d) {
      return '<tr' + (d.day === today ? ' class="today"' : '') + '><th scope="row">' + esc(d.day) + '</th><td>' + (d.closed ? '<span class="closed">Closed</span>' : (d.open && d.close ? esc(fmt(d.open) + ' – ' + fmt(d.close)) : '<span class="tbd">Hours coming soon</span>')) + '</td></tr>';
    }).join('');
    $('#hoursNote').textContent = (h.note || '');
    if (st) { var p = $('#openPill'); p.hidden = false; p.classList.add(st.open ? 'is-open' : 'is-closed'); $('#openText').textContent = st.text; }
  }

  /* ---- build your own bagel ---- */
  function renderByo(b, S) {
    var m = $('#byoMount'); if (!m) return;
    $('#byoHead').textContent = b.heading; $('#byoIntro').textContent = b.intro;
    var state = {};
    m.innerHTML = b.steps.map(function (s, i) {
      return '<fieldset class="byo-step" data-step="' + esc(s.id) + '"><legend class="sr">' + esc(s.title) + '</legend><div class="byo-title" aria-hidden="true"><span class="n">' + (i + 1) + '</span>' + esc(s.title) + '</div><div class="opts">' +
        s.options.map(function (o, k) { var id = 'byo-' + s.id + '-' + k; return '<label class="opt"><input type="' + (s.type === 'single' ? 'radio' : 'checkbox') + '" name="byo-' + esc(s.id) + '" id="' + id + '" value="' + esc(o) + '"><span>' + esc(o) + '</span></label>'; }).join('') + '</div></fieldset>';
    }).join('');
    var sum = $('#byoSummary'), copy = $('#byoCopy'), note = $('#byoNote');
    note.textContent = b.note || '';
    function update(e) {
      if (e && e.target && e.target.type === 'checkbox') {
        var step = b.steps.filter(function (s) { return 'byo-' + s.id === e.target.name; })[0];
        var n = $$('input[name="' + e.target.name + '"]:checked', m).length;
        if (step && step.max && n > step.max) { e.target.checked = false; return; }
      }
      var parts = [];
      b.steps.forEach(function (s) { var v = $$('input[name="byo-' + s.id + '"]:checked', m).map(function (x) { return x.value; }); state[s.id] = v; if (v.length) parts.push(s.id === 'bagel' ? v[0] + ' bagel' : (s.id === 'schmear' ? (v[0] === 'No schmear' ? 'no schmear' : v[0] + ' schmear') : v.join(', '))); });
      sum.textContent = parts.length ? 'Your bagel: ' + parts.join(' · ') : 'Pick a bagel to get started.';
      copy.disabled = !state.bagel || !state.bagel.length;
    }
    m.addEventListener('change', update); update();
    copy.addEventListener('click', function () {
      var t = 'Siren Harbour Cafe order: ' + sum.textContent.replace('Your bagel: ', '');
      var done = function () { copy.textContent = 'Copied! Show this at the counter'; setTimeout(function () { copy.textContent = 'Copy my order'; }, 3000); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, done); else done();
    });
  }

  /* ---- forms -> Supabase edge function ---- */
  function formsInit(S) {
    $$('form[data-api]').forEach(function (f) {
      var msg = $('.form-msg', f), btn = $('button[type=submit]', f);
      var pg = f.querySelector('[name=page]'); if (pg) pg.value = location.pathname;
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var o = { action: f.getAttribute('data-api') };
        Array.prototype.forEach.call(f.elements, function (el) { if (el.name && el.type !== 'submit') o[el.name] = el.value; });
        btn.disabled = true; msg.className = 'form-msg'; msg.textContent = 'Sending…';
        fetch(S.apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', 'apikey': S.publishableKey }, body: JSON.stringify(o) })
          .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
          .then(function (j) {
            if (j && j.ok) { msg.className = 'form-msg ok'; msg.textContent = f.getAttribute('data-ok') || 'Thank you! We got it.'; f.reset(); if (pg) pg.value = location.pathname; }
            else { msg.className = 'form-msg err'; msg.textContent = (j && j.error) || 'Something went wrong. Please try again.'; }
          })
          .catch(function () { msg.className = 'form-msg err'; msg.textContent = 'We could not send that. Please check your connection and try again.'; })
          .then(function () { btn.disabled = false; });
      });
    });
  }

  function applySettings(S) {
    function setHref(sel, url) { $$(sel).forEach(function (a) { if (url) { a.href = url; a.hidden = false; a.removeAttribute('aria-disabled'); } else { a.hidden = true; } }); }
    setHref('[data-fb]', S.facebookUrl); setHref('[data-ig]', S.instagramUrl); setHref('[data-tt]', S.tiktokUrl); setHref('[data-x]', S.xUrl);
    $$('[data-tel]').forEach(function (a) { if (S.tel) { a.href = 'tel:' + S.tel; a.textContent = a.getAttribute('data-label') ? a.getAttribute('data-label').replace('{phone}', S.phone) : S.phone; a.hidden = false; } else { a.hidden = true; } });
    $$('[data-phone-row]').forEach(function (li) { li.hidden = !S.tel; });
    $$('[data-email]').forEach(function (a) { if (S.email) { a.href = 'mailto:' + S.email; a.textContent = S.email; a.hidden = false; } else { a.hidden = true; } });
    var sq = (S.squareOnlineUrl || '').trim();
    if (sq) { /* ONE config value (content/settings.json -> squareOnlineUrl) turns the Square buttons on */
      $$('[data-sq]').forEach(function (a) { a.href = sq; a.target = '_blank'; a.rel = 'noopener'; a.removeAttribute('aria-disabled'); });
      var so = $('#sqSoon'); if (so) so.hidden = true;
      var tx = $('#sqText'); if (tx) tx.textContent = 'Order pickup straight from us, then walk right in and grab it.';
      $$('[data-order-cta]').forEach(function (a) { a.href = sq; a.target = '_blank'; a.rel = 'noopener'; });
    }
    var pz = (S.pizzaOrderUrl || '').trim();
    if (pz && S.pizzaStatus !== 'coming_soon') { $$('[data-pizza-order]').forEach(function (a) { a.href = pz; a.hidden = false; }); }
    var y = $('#yr'); if (y) y.textContent = new Date().getFullYear();
    $$('[data-addr]').forEach(function (e) { e.textContent = S.street + ', ' + S.city + ', ' + S.state + ' ' + S.zip; });
    var dir = $('#dirBtn'); if (dir) dir.href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(S.mapQuery);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var btn = $('.menu-btn'), nav = $('#nav');
    if (btn) {
      btn.addEventListener('click', function () { var o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
      $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }); });
    }
    ready.then(function (d) {
      applySettings(d.settings);
      if ($('#menuMount')) { renderMenu(d.menu); renderFeatured(d.menu); }
      renderEvents(d.specials); renderDiscounts(d.discounts);
      if ($('#hoursTable')) renderHours(d.hours);
      renderByo(d.byo, d.settings);
      formsInit(d.settings);
      if (window.AskUs && !document.body.classList.contains('ask-page')) window.AskUs.fab();
    }).catch(function (e) { console.warn('content load failed', e); });
  });
})();
