(() => {
  const applyCalTheme = () => {
    ['sesion', 'pack'].forEach((ns) => {
      if (window.Cal && window.Cal.ns && window.Cal.ns[ns]) {
        window.Cal.ns[ns]('ui', {
          theme: 'dark',
          hideEventTypeDetails: false,
          layout: 'month_view',
          styles: { branding: { brandColor: '#0F8CE0' } },
          cssVarsPerTheme: {
            dark: {
              'cal-brand': '#0F8CE0',
              'cal-brand-emphasis': '#299FEF',
              'cal-brand-text': '#FFFFFF',
              'cal-bg': '#0C1B34',
              'cal-bg-emphasis': '#13294B',
              'cal-bg-subtle': '#0E2344',
              'cal-border': '#223E6B',
              'cal-border-subtle': '#1A335C',
              'cal-border-emphasis': '#3878C7',
              'cal-text': '#E6EFFA',
              'cal-text-emphasis': '#FFFFFF',
              'cal-text-subtle': '#9BB2D1'
            }
          }
        });
      }
    });
  };

  applyCalTheme();

  const yearEl = document.getElementById('year');
  if (yearEl && !yearEl.textContent.trim()) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const observeOnce = (el, onEnter, options = { threshold: 0.25 }) => {
    if (!el || typeof onEnter !== 'function') return;
    if (!('IntersectionObserver' in window)) {
      onEnter(el);
      return;
    }
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        onEnter(entry.target);
        obs.unobserve(entry.target);
      });
    }, options);
    observer.observe(el);
  };

  const onResize = (fn, wait = 120) => {
    let timer = null;
    window.addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(fn, wait);
    });
  };

  const updateToggleSlider = (group) => {
    if (!group) return;
    const slider = group.querySelector('.cartera-toggle-slider');
    const active = group.querySelector('.cartera-toggle-btn.is-active');
    if (!slider || !active) return;
    slider.style.width = `${active.offsetWidth}px`;
    slider.style.height = `${active.offsetHeight}px`;
    slider.style.top = `${active.offsetTop}px`;
    slider.style.transform = `translateX(${active.offsetLeft}px)`;
  };

  const bindToggleButtons = (buttons, onSelect) => {
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        updateToggleSlider(btn.closest('[data-toggle-group]'));
        onSelect(btn);
      });
    });
  };

  const lockMaxHeight = (targetEl, mountEl, items, applyToClone) => {
    if (!targetEl || !Array.isArray(items) || items.length === 0) return;

    const measure = () => {
      const width = targetEl.offsetWidth;
      if (!width) return;

      const clone = targetEl.cloneNode(true);
      clone.style.position = 'absolute';
      clone.style.visibility = 'hidden';
      clone.style.pointerEvents = 'none';
      clone.style.top = '0';
      clone.style.left = '-99999px';
      clone.style.minHeight = '0';
      clone.style.height = 'auto';
      clone.style.width = `${width}px`;

      (mountEl || document.body).appendChild(clone);
      let maxH = 0;
      items.forEach((item) => {
        applyToClone(clone, item);
        maxH = Math.max(maxH, clone.offsetHeight);
      });
      clone.remove();

      if (maxH > 0) targetEl.style.minHeight = `${Math.ceil(maxH)}px`;
    };

    measure();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure);
    }
    onResize(measure, 120);
  };

  window.FM = {
    prefersReduced,
    observeOnce,
    onResize,
    updateToggleSlider,
    bindToggleButtons,
    lockMaxHeight
  };

  const initMobileNav = () => {
    const nav = document.querySelector('.site-nav');
    const wrap = nav && nav.querySelector('.wrap');
    const links = nav && nav.querySelector('.nav-links');
    if (!nav || !wrap || !links || wrap.querySelector('.nav-toggle')) return;

    if (!links.id) links.id = 'site-nav-menu';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-toggle';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', links.id);
    btn.setAttribute('aria-label', 'Abrir menú');
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M4 7h16M4 12h16M4 17h16"/>' +
      '</svg>';
    wrap.appendChild(btn);

    const setOpen = (open) => {
      nav.classList.toggle('is-menu-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    };

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(!nav.classList.contains('is-menu-open'));
    });

    links.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('click', (e) => {
      if (nav.classList.contains('is-menu-open') && !nav.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-menu-open')) {
        setOpen(false);
        btn.focus();
      }
    });

    onResize(() => {
      if (window.innerWidth > 780 && nav.classList.contains('is-menu-open')) {
        setOpen(false);
      }
    }, 100);
  };

  initMobileNav();

  if (prefersReduced) return;

  document.documentElement.classList.add('has-anim');

  const formatNumber = (value) => {
    return Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const animateCount = (el) => {
    const target = Number(el.dataset.countTo);
    if (!Number.isFinite(target)) return;

    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duration = 1100;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;
      el.textContent = `${prefix}${formatNumber(current)}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${prefix}${formatNumber(target)}${suffix}`;
      }
    };

    requestAnimationFrame(step);
  };

  const revealEls = document.querySelectorAll('[data-reveal]');
  const countEls = document.querySelectorAll('[data-count-to]');

  if (!('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach((el) => revealObserver.observe(el));

  const countObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.3 }
  );

  countEls.forEach((el) => countObserver.observe(el));
})();
