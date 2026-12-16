(() => {
  const widget = document.querySelector('[data-chart-widget]');
  if (!widget) return;

  const tabsWrap = widget.querySelector('.chart-tabs');
  const tabs = widget.querySelectorAll('[data-chart-tab]');
  const legendEl = widget.querySelector('.chart-legend');
  const mainPath = widget.querySelector('[data-chart-main]');
  const comparePath = widget.querySelector('[data-chart-compare]');
  const areaPath = widget.querySelector('[data-chart-area]');
  const dotEl = widget.querySelector('[data-chart-dot]');
  const legendMain = widget.querySelector('[data-legend-main]');
  const legendCompare = widget.querySelector('[data-legend-compare]');
  const captionEl = widget.querySelector('[data-chart-caption]');

  if (!mainPath || !comparePath || !areaPath || !dotEl) return;

  const datasets = {
    indexados: {
      tabIndex: 0,
      main: 'M28,118 C80,114 128,104 176,86 C224,66 268,46 312,24',
      compare: 'M28,118 C92,115 156,106 220,90 C258,80 286,68 312,56',
      area: 'M28,118 C80,114 128,104 176,86 C224,66 268,46 312,24 L312,122 L28,122 Z',
      dotX: 312,
      dotY: 24,
      legendMain: 'Cartera indexada',
      legendCompare: 'Aportaciones',
      caption: 'Diversificación global con costes bajos a largo plazo.'
    },
    compuesto: {
      tabIndex: 1,
      main: 'M28,120 C98,119 154,112 204,92 C252,72 284,42 312,14',
      compare: 'M28,120 L312,78',
      area: 'M28,120 C98,119 154,112 204,92 C252,72 284,42 312,14 L312,122 L28,122 Z',
      dotX: 312,
      dotY: 14,
      legendMain: 'Interés compuesto',
      legendCompare: 'Solo ahorro',
      caption: 'El tiempo multiplica cada aportación de forma exponencial.'
    },
    riesgo: {
      tabIndex: 2,
      main: 'M28,114 C96,102 152,92 208,72 C250,58 282,42 312,28',
      compare: 'M28,114 L72,82 L112,108 L156,64 L196,98 L238,44 L276,82 L312,38',
      area: 'M28,114 C96,102 152,92 208,72 C250,58 282,42 312,28 L312,122 L28,122 Z',
      dotX: 312,
      dotY: 28,
      legendMain: 'Diversificada',
      legendCompare: 'Sin diversificar',
      caption: 'Diversificar reduce sobresaltos sin renunciar al crecimiento.'
    }
  };

  let activeAnims = [];
  let hasAnimated = false;
  const prefersReduced = window.FM
    ? window.FM.prefersReduced
    : window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const animateChart = () => {
    hasAnimated = true;
    if (prefersReduced) return;
    if (typeof mainPath.animate !== 'function') return;

    activeAnims.forEach((anim) => anim.cancel());
    activeAnims = [];

    const mainLen = Math.ceil(mainPath.getTotalLength());
    const cmpLen = Math.ceil(comparePath.getTotalLength());

    activeAnims.push(
      mainPath.animate(
        [
          { strokeDasharray: `${mainLen}`, strokeDashoffset: mainLen, opacity: 0.45 },
          { strokeDasharray: `${mainLen}`, strokeDashoffset: 0, opacity: 1 }
        ],
        { duration: 720, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      ),
      comparePath.animate(
        [
          { strokeDasharray: `${cmpLen}`, strokeDashoffset: cmpLen, opacity: 0.35 },
          { strokeDasharray: `${cmpLen}`, strokeDashoffset: 0, opacity: 1 }
        ],
        { duration: 640, delay: 80, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      ),
      areaPath.animate(
        [
          { opacity: 0, transform: 'translateY(8px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ],
        { duration: 540, delay: 120, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' }
      ),
      dotEl.animate(
        [
          { opacity: 0, transform: 'scale(0.15)' },
          { opacity: 1, transform: 'scale(1.3)', offset: 0.72 },
          { opacity: 1, transform: 'scale(1)' }
        ],
        { duration: 360, delay: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' }
      )
    );

    if (legendEl) {
      activeAnims.push(
        legendEl.animate(
          [
            { opacity: 0, transform: 'translateY(4px)' },
            { opacity: 1, transform: 'translateY(0)' }
          ],
          { duration: 280, easing: 'ease-out' }
        )
      );
    }

    if (captionEl) {
      activeAnims.push(
        captionEl.animate(
          [
            { opacity: 0, transform: 'translateY(4px)' },
            { opacity: 1, transform: 'translateY(0)' }
          ],
          { duration: 280, easing: 'ease-out' }
        )
      );
    }
  };

  const setChart = (key, animate) => {
    const data = datasets[key];
    if (!data) return;

    if (tabsWrap) {
      tabsWrap.dataset.activeIndex = String(data.tabIndex);
    }

    tabs.forEach((btn) => {
      const active = btn.dataset.chartTab === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    mainPath.setAttribute('d', data.main);
    comparePath.setAttribute('d', data.compare);
    areaPath.setAttribute('d', data.area);
    dotEl.setAttribute('cx', String(data.dotX));
    dotEl.setAttribute('cy', String(data.dotY));

    if (legendMain) legendMain.textContent = data.legendMain;
    if (legendCompare) legendCompare.textContent = data.legendCompare;
    if (captionEl) captionEl.textContent = data.caption;

    if (animate) {
      animateChart();
    }
  };

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      setChart(btn.dataset.chartTab, true);
    });
  });

  const chartTrigger = () => {
    if (!hasAnimated) animateChart();
  };

  if (window.FM && typeof window.FM.observeOnce === 'function') {
    window.FM.observeOnce(widget, chartTrigger, { threshold: 0.35 });
  } else if ('IntersectionObserver' in window) {
    const chartObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          chartTrigger();
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.35 }
    );
    chartObserver.observe(widget);
  }
})();
