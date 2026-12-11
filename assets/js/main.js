/* Star Packaging – main script */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Year ---------- */
  $$('.year').forEach(el => (el.textContent = new Date().getFullYear()));

  /* ---------- Header + back to top ---------- */
  const header = $('.header');
  const toTop = $('.to-top');
  const onScroll = () => {
    header && header.classList.toggle('scrolled', window.scrollY > 30);
    toTop && toTop.classList.toggle('show', window.scrollY > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop && toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Mobile nav ---------- */
  const burger = $('.burger'), nav = $('.nav');
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open);
    });
    $$('a', nav).forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('open'); burger.classList.remove('open');
    }));
  }

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$('.reveal, .reveal-left').forEach((el, i) => {
    if (!el.style.transitionDelay) el.style.transitionDelay = (i % 4) * 0.08 + 's';
    io.observe(el);
  });

  /* ---------- Counters ---------- */
  const cio = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count, suffix = el.dataset.suffix || '';
      const t0 = performance.now(), dur = 1600;
      const tick = t => {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-ZA') + (p === 1 ? suffix : '');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      cio.unobserve(el);
    });
  }, { threshold: 0.5 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- Toast ---------- */
  const toast = $('.toast');
  let toastTimer;
  function showToast(msg, withButton) {
    if (!toast) return;
    toast.innerHTML = '';
    const span = document.createElement('span');
    span.textContent = msg;
    toast.appendChild(span);
    if (withButton) {
      const b = document.createElement('button');
      b.textContent = 'View quote';
      b.addEventListener('click', openDrawer);
      toast.appendChild(b);
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  }

  /* ---------- Quote basket (saved in the browser) ---------- */
  const KEY = 'starpack_quote';
  let quote = [];
  try { quote = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { quote = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(quote)); } catch (e) {} };

  const drawer = $('.drawer'), overlay = $('.overlay');
  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add('open'); overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
    toast && toast.classList.remove('show');
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('open'); overlay.classList.remove('show');
    document.body.style.overflow = '';
  }
  $$('[data-open-quote]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openDrawer(); }));
  overlay && overlay.addEventListener('click', closeDrawer);
  $('.drawer__close') && $('.drawer__close').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrawer(); closeLightbox(); } });

  function renderQuote() {
    const total = quote.reduce((n, i) => n + 1, 0);
    $$('.quote-count').forEach(c => {
      c.textContent = total;
      c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
    });
    const list = $('.q-list');
    if (list) {
      list.innerHTML = '';
      if (!quote.length) {
        list.innerHTML = '<div class="q-empty"><svg viewBox="0 0 24 24"><path d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7.2 14.8h9.9a2 2 0 0 0 1.8-1.1L22 7H5.2L4.3 5H1v2h2l3.6 7.6L5.2 17H19v-2H7.4z"/></svg>Your quote list is empty.<br>Browse <a href="products.html" style="color:var(--red);font-weight:700">our products</a> and click "Add to Quote".</div>';
      }
      quote.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'q-item';
        let img;
        if (item.icon) { img = document.createElement('div'); img.className = 'q-thumb'; img.innerHTML = item.icon; }
        else { img = document.createElement('img'); img.src = item.img; img.alt = ''; }
        const info = document.createElement('div');
        const s = document.createElement('strong'); s.textContent = item.name;
        const sm = document.createElement('small'); sm.textContent = item.option;
        info.append(s, sm);
        const ctrl = document.createElement('div'); ctrl.className = 'q-item__ctrl';
        const qty = document.createElement('input');
        qty.type = 'number'; qty.min = 1; qty.value = item.qty; qty.setAttribute('aria-label', 'Quantity for ' + item.name);
        qty.addEventListener('change', () => { item.qty = Math.max(1, parseInt(qty.value, 10) || 1); qty.value = item.qty; save(); syncHidden(); });
        const rm = document.createElement('button'); rm.type = 'button'; rm.textContent = 'Remove';
        rm.addEventListener('click', () => { quote.splice(idx, 1); save(); renderQuote(); });
        ctrl.append(qty, rm);
        row.append(img, info, ctrl);
        list.appendChild(row);
      });
    }
    syncHidden();
    $$('.add-quote').forEach(b => {
      const card = b.closest('.product');
      const inList = card && quote.some(i => i.id === card.dataset.id);
      b.classList.toggle('added', !!inList);
      b.textContent = inList ? '✓ In your quote – add more' : '+ Add to Quote';
    });
  }
  function syncHidden() {
    const txt = quote.map(i => `${i.name} (${i.option}) x ${i.qty}`).join('\n');
    $$('.quote-items-field').forEach(f => (f.value = txt));
  }

  $$('.add-quote').forEach(btn => btn.addEventListener('click', () => {
    const card = btn.closest('.product');
    const sel = $('select', card), qtyEl = $('input[type=number]', card);
    const option = sel ? sel.value : 'Standard';
    const qty = Math.max(1, parseInt(qtyEl && qtyEl.value, 10) || 1);
    const id = card.dataset.id + '|' + option;
    const existing = quote.find(i => i.key === id);
    if (existing) existing.qty += qty;
    else {
      const img = $('img', card), iconBox = $('.product__img--icon svg', card);
      quote.push({ key: id, id: card.dataset.id, name: $('h3', card).textContent, option, qty,
        img: img ? img.getAttribute('src') : '', icon: iconBox ? iconBox.outerHTML : '' });
    }
    save(); renderQuote();
    showToast(`${$('h3', card).textContent} added to your quote`, true);
  }));
  renderQuote();

  /* ---------- Products: category tabs, collapsible sections, search ---------- */
  const products = $$('.product');
  if (products.length) {
    const fBtns = $$('.cat-tabs button');
    const search = $('#productSearch'), none = $('.no-results'), countEl = $('#shownCount');
    const sections = $$('.p-section');
    let cat = 'all';
    const setOpen = (s, open) => {
      s.classList.toggle('open', open);
      $('.p-head', s).setAttribute('aria-expanded', open);
    };
    const apply = (collapseAll) => {
      const term = (search ? search.value : '').toLowerCase().trim();
      let shown = 0;
      products.forEach(p => {
        const ok = (cat === 'all' || p.dataset.cat === cat) && (!term || p.textContent.toLowerCase().includes(term));
        p.classList.toggle('hide', !ok);
        if (ok) shown++;
      });
      sections.forEach(s => {
        const has = $$('.product:not(.hide)', s).length > 0;
        s.classList.toggle('hide', !has);
        if (cat !== 'all' || term) setOpen(s, has);      // one category or a search: show the products
        else if (collapseAll) setOpen(s, false);          // "All": headers only
      });
      if (countEl) countEl.textContent = shown;
      none && (none.style.display = shown ? 'none' : 'block');
    };
    sections.forEach(s => $('.p-head', s).addEventListener('click', () => setOpen(s, !s.classList.contains('open'))));
    fBtns.forEach(b => b.addEventListener('click', () => {
      cat = b.dataset.filter;
      fBtns.forEach(x => x.classList.toggle('active', x === b));
      apply(true);
    }));
    let wasSearching = false;
    search && search.addEventListener('input', () => {
      const searching = !!search.value.trim();
      apply(wasSearching && !searching);
      wasSearching = searching;
    });
    const hash = location.hash.replace('#', '');
    const hb = fBtns.find(b => b.dataset.filter === hash);
    if (hb) hb.click(); else apply(true);
  }

  /* ---------- Gallery filter + lightbox ---------- */
  const gItems = $$('.g-item');
  const lb = $('.lightbox');
  let lbList = [], lbIndex = 0;
  function showLb() {
    const a = lbList[lbIndex];
    $('img', lb).src = a.getAttribute('href');
    $('.lightbox__cap', lb).textContent = a.dataset.caption || '';
  }
  function closeLightbox() { lb && lb.classList.remove('open'); }
  if (gItems.length && lb) {
    $$('.g-filters button').forEach(b => b.addEventListener('click', () => {
      $$('.g-filters button').forEach(x => x.classList.toggle('active', x === b));
      gItems.forEach(g => g.classList.toggle('hide', b.dataset.filter !== 'all' && g.dataset.cat !== b.dataset.filter));
    }));
    gItems.forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      lbList = gItems.filter(g => !g.classList.contains('hide'));
      lbIndex = lbList.indexOf(a);
      showLb(); lb.classList.add('open');
    }));
    $('.lb-close', lb).addEventListener('click', closeLightbox);
    $('.lb-prev', lb).addEventListener('click', () => { lbIndex = (lbIndex - 1 + lbList.length) % lbList.length; showLb(); });
    $('.lb-next', lb).addEventListener('click', () => { lbIndex = (lbIndex + 1) % lbList.length; showLb(); });
    lb.addEventListener('click', e => { if (e.target === lb) closeLightbox(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'ArrowRight') $('.lb-next', lb).click();
      if (e.key === 'ArrowLeft') $('.lb-prev', lb).click();
    });
  }

  /* ---------- Vacancy accordion ---------- */
  const jobs = $$('.job');
  jobs.forEach(job => {
    const body = $('.job__body', job);
    $('.job__head', job).addEventListener('click', () => {
      const open = !job.classList.contains('open');
      jobs.forEach(j => { j.classList.remove('open'); $('.job__body', j).style.maxHeight = 0; $('.job__head', j).setAttribute('aria-expanded', 'false'); });
      if (open) { job.classList.add('open'); body.style.maxHeight = body.scrollHeight + 'px'; $('.job__head', job).setAttribute('aria-expanded', 'true'); }
    });
  });
  $$('[data-apply]').forEach(b => b.addEventListener('click', () => {
    const sel = $('#applyPosition');
    if (sel) sel.value = b.dataset.apply;
    $('#apply') && $('#apply').scrollIntoView({ behavior: 'smooth' });
  }));

  /* ---------- CV upload box ---------- */
  $$('.file-drop').forEach(box => {
    const input = $('input', box), label = $('.file-name', box);
    box.addEventListener('click', () => input.click());
    input.addEventListener('change', () => { label.textContent = input.files[0] ? input.files[0].name : ''; });
    ['dragover', 'dragenter'].forEach(ev => box.addEventListener(ev, e => { e.preventDefault(); box.classList.add('drag'); }));
    ['dragleave', 'drop'].forEach(ev => box.addEventListener(ev, e => { e.preventDefault(); box.classList.remove('drag'); }));
    box.addEventListener('drop', e => { if (e.dataTransfer.files[0]) { input.files = e.dataTransfer.files; label.textContent = e.dataTransfer.files[0].name; } });
  });

  /* ---------- Trading hours: highlight today ---------- */
  const day = new Date().getDay();
  $$('.hours tr[data-days]').forEach(tr => { if (tr.dataset.days.split(',').map(Number).includes(day)) tr.classList.add('today'); });

  /* ---------- Forms (front-end only until connected to email / WordPress) ---------- */
  $$('form[data-form]').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault();
    const msg = $('.form-msg', form);
    if (form.dataset.form === 'quote' && !quote.length) {
      msg.classList.add('err');
      msg.textContent = 'Please add at least one product to your quote list first.';
      return;
    }
    msg.classList.remove('err');
    msg.textContent = form.dataset.success || 'Thank you! We will be in touch shortly.';
    form.reset();
    $$('.file-name', form).forEach(l => (l.textContent = ''));
    if (form.dataset.form === 'quote') { quote = []; save(); renderQuote(); }
  }));
})();
