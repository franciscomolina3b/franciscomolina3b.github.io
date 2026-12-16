(() => {
  const FM = window.FM || {};
  const prefersReduced = Boolean(FM.prefersReduced);

  const toggleGroups = document.querySelectorAll('[data-toggle-group]');
  const refreshAllSliders = () => {
    toggleGroups.forEach((group) => FM.updateToggleSlider && FM.updateToggleSlider(group));
  };
  refreshAllSliders();
  if (FM.onResize) {
    FM.onResize(refreshAllSliders, 80);
  } else {
    window.addEventListener('resize', refreshAllSliders);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(refreshAllSliders);
  }

  const pieSvg = document.querySelector('[data-pie-svg]');
  const slice1 = document.querySelector('[data-slice="0"]');
  const slice2 = document.querySelector('[data-slice="1"]');
  const pieLegend = document.querySelector('[data-pie-legend]');
  const chartButtons = document.querySelectorAll('[data-chart-mode]');
  const pieDrawer = document.querySelector('[data-pie-drawer]');
  const pieDrawerCard = document.querySelector('[data-pie-drawer-card]');
  const pieDrawerBody = document.querySelector('[data-pie-drawer-body]');
  const pieDrawerTitle = document.querySelector('[data-pie-drawer-title]');
  const pieDrawerMetric = document.querySelector('[data-pie-drawer-metric]');
  const pieDrawerDesc = document.querySelector('[data-pie-drawer-desc]');
  const pieDrawerTags = document.querySelector('[data-pie-drawer-tags]');

  const buildPiePaths = (pct) => {
    const cx = 120;
    const cy = 120;
    const r = 104;
    const angle = 2 * Math.PI * (pct / 100);
    const x = (cx + r * Math.sin(angle)).toFixed(2);
    const y = (cy - r * Math.cos(angle)).toFixed(2);
    const large1 = pct > 50 ? 1 : 0;
    const large2 = (100 - pct) > 50 ? 1 : 0;
    return [
      `M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${large1} 1 ${x} ${y} Z`,
      `M ${cx} ${cy} L ${x} ${y} A ${r} ${r} 0 ${large2} 1 ${cx} ${cy - r} Z`
    ];
  };

  const chartViews = {
    asignacion: {
      pct: 60,
      aria: '60 % renta variable y 40 % renta fija',
      items: [
        {
          color: '#0C2141',
          label: 'Renta variable (60 %)',
          title: 'Renta variable',
          metric: '60 % · ~18.600 €',
          desc: 'Motor de crecimiento a largo plazo compuesto por mi fondo indexado mensual, fondos value de convicción y acciones individuales.',
          tags: ['MSCI World (aportación mensual)', 'Cobas', 'Horos', 'Pictet China (−13 %)', 'Berkshire Hathaway', 'Amper', 'OHL']
        },
        {
          color: '#0F8CE0',
          label: 'Renta fija (40 %)',
          title: 'Renta fija y bloque defensivo',
          metric: '40 % · ~12.400 €',
          desc: 'Mantengo un 40 % en posiciones defensivas y liquidez porque pronto voy a necesitar parte del dinero y quiero evitar sobresaltos a corto plazo.',
          tags: ['DNCA', 'Dunas', 'Liquidez en Trade Republic']
        }
      ]
    },
    plataformas: {
      pct: 84,
      aria: '84 % en MyInvestor y 16 % en Trade Republic',
      items: [
        {
          color: '#0F8CE0',
          label: 'MyInvestor · ~26.000 € (84 %)',
          title: 'MyInvestor',
          metric: '~26.000 € · 84 %',
          desc: 'Plataforma principal donde concentro la cartera de fondos indexados, gestión activa y mixtos defensivos.',
          tags: ['MSCI World', 'Cobas', 'Horos', 'Pictet China', 'DNCA', 'Dunas']
        },
        {
          color: '#0C2141',
          label: 'Trade Republic · ~5.000 € (16 %)',
          title: 'Trade Republic',
          metric: '~5.000 € · 16 %',
          desc: 'Capital complementario destinado a liquidez remunerada disponible y seguimiento de acciones individuales.',
          tags: ['Liquidez', 'Berkshire Hathaway', 'Amper', 'OHL']
        }
      ]
    }
  };

  let currentChartMode = 'asignacion';
  let currentPct = 60;
  let pieAnimRaf = null;
  let activeSliceIdx = 0;

  const swapTextFade = (bodyEl) => {
    if (!bodyEl || prefersReduced) return;
    bodyEl.classList.remove('is-swapping');
    void bodyEl.offsetWidth;
    bodyEl.classList.add('is-swapping');
  };

  FM.swapTextFade = swapTextFade;

  const renderTagsInto = (container, tags) => {
    if (!container) return;
    const frag = document.createDocumentFragment();
    tags.forEach((tag) => {
      const pill = document.createElement('span');
      pill.className = 'cartera-mini-tag';
      pill.textContent = tag;
      frag.appendChild(pill);
    });
    container.replaceChildren(frag);
  };

  const setPiePathsAtPct = (pct) => {
    if (!slice1 || !slice2) return;
    const [d1, d2] = buildPiePaths(pct);
    slice1.setAttribute('d', d1);
    slice2.setAttribute('d', d2);
  };

  const animatePieTo = (targetPct) => {
    if (pieAnimRaf) cancelAnimationFrame(pieAnimRaf);
    if (prefersReduced || Math.abs(targetPct - currentPct) < 0.1) {
      currentPct = targetPct;
      setPiePathsAtPct(targetPct);
      return;
    }

    const startPct = currentPct;
    const startTime = performance.now();
    const duration = 480;
    const step = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      currentPct = startPct + (targetPct - startPct) * eased;
      setPiePathsAtPct(currentPct);
      if (t < 1) {
        pieAnimRaf = requestAnimationFrame(step);
      } else {
        currentPct = targetPct;
        pieAnimRaf = null;
      }
    };
    pieAnimRaf = requestAnimationFrame(step);
  };

  const showSliceDetail = (idx, highlightPie = true) => {
    const view = chartViews[currentChartMode];
    const item = view && view.items[idx];
    if (!item || !pieDrawer) return;
    const changed = activeSliceIdx !== idx || (pieDrawerTitle && pieDrawerTitle.textContent !== item.title);
    activeSliceIdx = idx;

    if (highlightPie) {
      if (pieSvg) pieSvg.classList.add('has-hover');
      [slice1, slice2].forEach((s, i) => s && s.classList.toggle('is-hovered', i === idx));
      if (pieLegend) {
        pieLegend.querySelectorAll('.cartera-legend-entry').forEach((el, i) => {
          el.classList.toggle('is-hovered', i === idx);
        });
      }
    }

    if (pieDrawerTitle) pieDrawerTitle.textContent = item.title;
    if (pieDrawerMetric) pieDrawerMetric.textContent = item.metric;
    if (pieDrawerDesc) pieDrawerDesc.textContent = item.desc;
    renderTagsInto(pieDrawerTags, item.tags);
    if (changed) swapTextFade(pieDrawerBody);
  };

  const clearPieHover = () => {
    if (pieSvg) pieSvg.classList.remove('has-hover');
    [slice1, slice2].forEach((s) => s && s.classList.remove('is-hovered'));
    if (pieLegend) {
      pieLegend.querySelectorAll('.cartera-legend-entry').forEach((el) => el.classList.remove('is-hovered'));
    }
  };

  const bindSliceTriggers = (el, idx) => {
    if (!el) return;
    el.addEventListener('mouseenter', () => showSliceDetail(idx, true));
    el.addEventListener('focus', () => showSliceDetail(idx, true));
    el.addEventListener('mouseleave', clearPieHover);
    el.addEventListener('blur', clearPieHover);
    el.addEventListener('click', () => showSliceDetail(idx, true));
  };

  [slice1, slice2].forEach(bindSliceTriggers);
  if (pieLegend) {
    pieLegend.querySelectorAll('.cartera-legend-entry').forEach(bindSliceTriggers);
  }

  const renderLegend = (items) => {
    if (!pieLegend) return;
    const frag = document.createDocumentFragment();
    items.forEach((item, idx) => {
      const entry = document.createElement('button');
      entry.type = 'button';
      entry.className = 'cartera-legend-entry';
      entry.dataset.legendIdx = String(idx);
      const swatch = document.createElement('i');
      swatch.className = 'cartera-swatch';
      swatch.style.background = item.color;
      const text = document.createElement('span');
      text.textContent = item.label;
      entry.append(swatch, text);
      bindSliceTriggers(entry, idx);
      frag.appendChild(entry);
    });
    pieLegend.replaceChildren(frag);
  };

  if (FM.bindToggleButtons) {
    FM.bindToggleButtons(chartButtons, (btn) => {
      const mode = btn.dataset.chartMode;
      const view = chartViews[mode];
      if (!view || !slice1 || !slice2) return;
      currentChartMode = mode;

      slice1.setAttribute('fill', view.items[0].color);
      slice2.setAttribute('fill', view.items[1].color);
      animatePieTo(view.pct);
      if (pieSvg) pieSvg.setAttribute('aria-label', view.aria);
      renderLegend(view.items);
      showSliceDetail(0, false);
      clearPieHover();
    });
  }

  const allPieItems = Object.values(chartViews).flatMap((v) => v.items);
  if (FM.lockMaxHeight && pieDrawerCard) {
    FM.lockMaxHeight(pieDrawerCard, pieDrawer, allPieItems, (clone, item) => {
      const t = clone.querySelector('[data-pie-drawer-title]');
      const m = clone.querySelector('[data-pie-drawer-metric]');
      const d = clone.querySelector('[data-pie-drawer-desc]');
      const tags = clone.querySelector('[data-pie-drawer-tags]');
      if (t) t.textContent = item.title;
      if (m) m.textContent = item.metric;
      if (d) d.textContent = item.desc;
      renderTagsInto(tags, item.tags);
    });
  }
})();
