/* Ozguc Dalga — Portfolio interactions. No dependencies. */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  /* ---------- Theme ---------- */
  const setTheme = (t) => {
    const apply = () => { root.dataset.theme = t; localStorage.setItem('theme', t); };
    if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply);
    else apply();
  };
  const toggleTheme = () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  $('#theme-toggle')?.addEventListener('click', toggleTheme);

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('.menu-btn');
  const navLinks = $('#nav-links');
  const setMenu = (open) => {
    if (!menuBtn || !navLinks) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    navLinks.classList.toggle('open', open);
  };
  menuBtn?.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  $$('#nav-links a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', (e) => {
    if (navLinks?.classList.contains('open') && !e.target.closest('.nav')) setMenu(false);
  });

  /* ---------- Scroll: progress bar, nav shadow, active link ---------- */
  const navWrap = $('.nav-wrap');
  const progress = $('.scroll-progress');
  let ticking = false;
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress?.style.setProperty('--progress', max > 0 ? (scrollY / max).toFixed(4) : 0);
    navWrap?.classList.toggle('scrolled', scrollY > 20);
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  const links = $$('#nav-links a');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => sectionObserver.observe(s));

  /* ---------- Reveal on scroll (with a small stagger) ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => {
    const siblings = $$(':scope > .reveal', el.parentElement);
    el.style.setProperty('--d', `${Math.min(siblings.indexOf(el), 6) * 70}ms`);
    revealObserver.observe(el);
  });

  /* ---------- Spotlight cards follow the cursor ---------- */
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.spotlight');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });

  /* ---------- 3D tilt on the portrait ---------- */
  const tilt = $('.tilt');
  if (tilt && !reduceMotion && matchMedia('(pointer: fine)').matches) {
    tilt.parentElement.addEventListener('pointermove', (e) => {
      const r = tilt.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
    });
    tilt.parentElement.addEventListener('pointerleave', () => { tilt.style.transform = ''; });
  }

  /* ---------- Rotating words in the hero ---------- */
  const rotator = $('#rotator-text');
  const words = ['Java & Spring Boot', 'React & Angular', 'Node.js', 'Python & LangChain', 'C# & .NET'];
  if (rotator && !reduceMotion) {
    let i = 0;
    setInterval(() => {
      rotator.classList.add('out');
      setTimeout(() => {
        i = (i + 1) % words.length;
        rotator.textContent = words[i];
        rotator.classList.remove('out');
      }, 350);
    }, 2600);
  }

  /* ---------- Animated counters ---------- */
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.target);
      countObserver.unobserve(el);
      if (reduceMotion) { el.textContent = target; return; }
      const start = performance.now();
      const step = (now) => {
        const p = Math.min((now - start) / 1200, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  $$('[data-count], [data-count-from]').forEach((el) => {
    // Counts derived from the page stay accurate as projects/posts are added.
    el.dataset.target = el.dataset.count ?? $$(el.dataset.countFrom).length;
    countObserver.observe(el);
  });

  /* ---------- Project filters ---------- */
  const filters = $$('.filter');
  const projects = $$('.project');
  const empty = $('.empty-state');
  filters.forEach((btn) => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    const apply = () => {
      filters.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      let shown = 0;
      projects.forEach((p) => {
        const match = f === 'all' || p.dataset.tags.split(' ').includes(f);
        p.classList.toggle('is-hidden', !match);
        if (match) { p.classList.add('in'); shown++; }
      });
      if (empty) empty.hidden = shown > 0;
    };
    if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply);
    else apply();
  }));

  /* ---------- Toast ---------- */
  const toast = $('#toast');
  let toastTimer;
  const showToast = (msg, type = 'success') => {
    if (!toast) return;
    toast.className = `toast ${type}`;
    $('.toast-msg', toast).textContent = msg;
    $('.toast-icon use', toast).setAttribute('href', type === 'success' ? '#i-check' : '#i-alert');
    requestAnimationFrame(() => toast.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 4500);
  };

  /* ---------- Contact form (EmailJS, loaded on demand) ---------- */
  const EMAILJS = { publicKey: 'dkaBIZPjEcL8J1VX2', service: 'service_lgws63i', template: 'template_r4bbbdr' };
  let emailjsReady;
  const loadEmailJS = () => emailjsReady ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'js/vendor/emailjs-4.4.1.min.js'; // self-hosted: no CDN to be blocked
    s.onload = () => { window.emailjs.init({ publicKey: EMAILJS.publicKey }); resolve(window.emailjs); };
    s.onerror = () => { emailjsReady = null; reject(new Error('EmailJS failed to load')); };
    document.head.appendChild(s);
  });

  const form = $('#contact-form');
  if (form) {
    form.addEventListener('focusin', () => loadEmailJS().catch(() => {}), { once: true });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      let valid = true;
      $$('input, textarea', form).forEach((f) => {
        const ok = f.checkValidity() && f.value.trim() !== '';
        f.closest('.field').classList.toggle('invalid', !ok);
        if (!ok && valid) { f.focus(); valid = false; }
      });
      if (!valid) { showToast('Please fill in every field with a valid email.', 'error'); return; }

      const btn = $('button[type="submit"]', form);
      const label = $('span', btn);
      const original = label.textContent;
      btn.disabled = true;
      label.textContent = 'Sending…';
      try {
        const emailjs = await loadEmailJS();
        await emailjs.send(EMAILJS.service, EMAILJS.template, {
          name: form.name.value.trim(),
          email: form.email.value.trim(),
          message: form.message.value.trim(),
        });
        form.reset();
        showToast("Thanks! Your message is on its way — I'll reply soon.");
      } catch (err) {
        // EmailJS rejects with { status, text }; surface it so problems are easy to diagnose.
        const detail = err && err.status ? `${err.status}: ${err.text}` : (err && err.message) || String(err);
        console.error('[contact form] EmailJS send failed —', detail, err);
        showToast(`Message not sent (${detail}). Please try again or reach me on LinkedIn.`, 'error');
      } finally {
        btn.disabled = false;
        label.textContent = original;
      }
    });
    form.addEventListener('input', (e) => e.target.closest('.field')?.classList.remove('invalid'));
  }

  /* ---------- Command palette (⌘K / Ctrl+K) ---------- */
  const dialog = $('#cmdk');
  const input = $('#cmdk-input');
  const list = $('#cmdk-list');
  const go = (hash) => () => $(hash)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  const open = (url) => () => window.open(url, '_blank', 'noopener');
  const commands = [
    { group: 'Navigate', label: 'Home', icon: 'i-hash', run: go('#home') },
    { group: 'Navigate', label: 'About', icon: 'i-hash', run: go('#about') },
    { group: 'Navigate', label: 'Work', icon: 'i-hash', run: go('#work') },
    { group: 'Navigate', label: 'Writing', icon: 'i-hash', run: go('#writing') },
    { group: 'Navigate', label: 'Contact', icon: 'i-hash', run: go('#contact') },
    { group: 'Actions', label: 'Toggle light / dark theme', icon: 'i-sun', run: toggleTheme },
    { group: 'Actions', label: 'Download résumé', icon: 'i-download', run: () => {
      const a = Object.assign(document.createElement('a'), { href: 'assets/images/profile/ozgucDalgaResume (5).pdf', download: 'OzgucDalga-Resume.pdf' });
      a.click();
    } },
    { group: 'Actions', label: 'Send me a message', icon: 'i-mail', run: () => { go('#contact')(); setTimeout(() => $('#cf-name')?.focus({ preventScroll: true }), 600); } },
    { group: 'Links', label: 'GitHub', hint: 'ozgucdlg', icon: 'i-github', run: open('https://github.com/ozgucdlg') },
    { group: 'Links', label: 'LinkedIn', icon: 'i-linkedin', run: open('https://www.linkedin.com/in/ozguc-dalga-702136322/') },
    { group: 'Links', label: 'Medium', hint: '@ozgucdalga', icon: 'i-medium', run: open('https://medium.com/@ozgucdalga') },
  ];
  let filtered = commands;
  let selected = 0;

  const render = () => {
    const q = input.value.trim().toLowerCase();
    filtered = commands.filter((c) => (c.label + ' ' + c.group + ' ' + (c.hint || '')).toLowerCase().includes(q));
    selected = Math.min(selected, Math.max(filtered.length - 1, 0));
    list.innerHTML = '';
    if (!filtered.length) {
      list.innerHTML = '<li class="cmdk-empty">No results</li>';
      return;
    }
    let lastGroup;
    filtered.forEach((c, i) => {
      if (c.group !== lastGroup) {
        const g = document.createElement('li');
        g.className = 'cmdk-group';
        g.setAttribute('role', 'presentation');
        g.textContent = c.group;
        list.appendChild(g);
        lastGroup = c.group;
      }
      const li = document.createElement('li');
      li.className = 'cmdk-item';
      li.id = `cmdk-${i}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === selected));
      li.innerHTML = `<svg><use href="#${c.icon}"/></svg><span></span>${c.hint ? '<span class="hint"></span>' : ''}`;
      li.children[1].textContent = c.label;
      if (c.hint) li.children[2].textContent = c.hint;
      li.addEventListener('click', () => runCommand(i));
      li.addEventListener('pointermove', () => { if (selected !== i) { selected = i; highlight(); } });
      list.appendChild(li);
    });
    input.setAttribute('aria-activedescendant', `cmdk-${selected}`);
  };
  const highlight = () => {
    $$('.cmdk-item', list).forEach((el) => el.setAttribute('aria-selected', String(el.id === `cmdk-${selected}`)));
    $(`#cmdk-${selected}`)?.scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', `cmdk-${selected}`);
  };
  const openPalette = () => {
    if (!dialog || dialog.open) return;
    input.value = '';
    selected = 0;
    render();
    dialog.showModal();
    input.focus();
  };
  const closePalette = () => dialog?.open && dialog.close();
  const runCommand = (i) => { const c = filtered[i]; closePalette(); c?.run(); };

  if (dialog) {
    $$('[data-open-cmdk]').forEach((b) => b.addEventListener('click', openPalette));
    input.addEventListener('input', () => { selected = 0; render(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); selected = (selected + 1) % filtered.length; highlight(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); selected = (selected - 1 + filtered.length) % filtered.length; highlight(); }
      else if (e.key === 'Enter') { e.preventDefault(); runCommand(selected); }
    });
    dialog.addEventListener('click', (e) => { if (e.target === dialog) closePalette(); });
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        dialog.open ? closePalette() : openPalette();
      } else if (e.key === '/' && !dialog.open && !e.target.closest('input, textarea')) {
        e.preventDefault();
        openPalette();
      }
    });
  }

  /* ---------- Misc ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  if (!isMac) $$('.kbd').forEach((k) => { k.textContent = k.textContent.replace('⌘', 'Ctrl '); });
})();
