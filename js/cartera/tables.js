(() => {
  const FM = window.FM || {};
  const prefersReduced = Boolean(FM.prefersReduced);

  // Bar-chart panel toggle with smooth width animation
  const barsButtons = document.querySelectorAll('[data-bars-mode]');
  const barsPanels = document.querySelectorAll('[data-bars-panel]');

  if (FM.bindToggleButtons) {
    FM.bindToggleButtons(barsButtons, (btn) => {
      const mode = btn.dataset.barsMode;
      barsPanels.forEach((panel) => {
        const show = panel.dataset.barsPanel === mode;
        panel.hidden = !show;
        if (show && !prefersReduced) {
          panel.querySelectorAll('.cartera-bar-fill').forEach((fill) => {
            const targetW = fill.style.width;
            fill.style.width = '0%';
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                fill.style.width = targetW;
              });
            });
          });
        }
      });
    });
  }

  // Distribution table toggle
  const distButtons = document.querySelectorAll('[data-dist-mode]');
  const distPanels = document.querySelectorAll('[data-dist-panel]');

  if (FM.bindToggleButtons) {
    FM.bindToggleButtons(distButtons, (btn) => {
      const mode = btn.dataset.distMode;
      distPanels.forEach((panel) => {
        panel.hidden = panel.dataset.distPanel !== mode;
      });
    });
  }

  // Holdings table filter & active row detail card
  const posButtons = document.querySelectorAll('[data-pos-filter]');
  const posRows = Array.from(document.querySelectorAll('[data-pos-tbody] tr'));
  const posDrawer = document.querySelector('[data-pos-drawer]');
  const posDrawerCard = document.querySelector('[data-pos-drawer-card]');
  const posDrawerBody = document.querySelector('[data-pos-drawer-body]');
  const posDrawerTitle = document.querySelector('[data-pos-drawer-title]');
  const posDrawerBadge = document.querySelector('[data-pos-drawer-badge]');
  const posDrawerDesc = document.querySelector('[data-pos-drawer-desc]');
  let activePosRow = posRows[0] || null;

  const showPosDetail = (row) => {
    if (!row || !posDrawer) return;
    const changed = activePosRow !== row;
    activePosRow = row;
    posRows.forEach((r) => r.classList.toggle('is-row-active', r === row));
    if (posDrawerTitle) posDrawerTitle.textContent = row.dataset.title || '';
    if (posDrawerBadge) {
      posDrawerBadge.textContent = row.dataset.badge || '';
      posDrawerBadge.className = 'cartera-drawer-metric';
      if (row.dataset.tone === 'red') posDrawerBadge.classList.add('is-red');
      if (row.dataset.tone === 'green') posDrawerBadge.classList.add('is-green');
    }
    if (posDrawerDesc) posDrawerDesc.textContent = row.dataset.detail || '';
    if (changed && FM.swapTextFade) FM.swapTextFade(posDrawerBody);
  };

  if (activePosRow) {
    showPosDetail(activePosRow);
  }

  posRows.forEach((row) => {
    row.addEventListener('mouseenter', () => showPosDetail(row));
    row.addEventListener('focus', () => showPosDetail(row));
    row.addEventListener('click', () => showPosDetail(row));
  });

  if (FM.bindToggleButtons) {
    FM.bindToggleButtons(posButtons, (btn) => {
      const filter = btn.dataset.posFilter;
      let visibleIdx = 0;
      let firstVisible = null;

      posRows.forEach((row) => {
        const match = filter === 'all' || row.dataset.category === filter;
        row.classList.toggle('is-hidden', !match);
        row.classList.remove('is-anim-in');
        if (match) {
          if (!firstVisible) firstVisible = row;
          if (!prefersReduced) {
            void row.offsetWidth;
            row.style.animationDelay = `${visibleIdx * 24}ms`;
            row.classList.add('is-anim-in');
          }
          visibleIdx += 1;
        }
      });

      if (activePosRow && activePosRow.classList.contains('is-hidden') && firstVisible) {
        showPosDetail(firstVisible);
      }
    });
  }

  if (FM.lockMaxHeight && posDrawerCard && posRows.length > 0) {
    FM.lockMaxHeight(posDrawerCard, posDrawer, posRows, (clone, row) => {
      const t = clone.querySelector('[data-pos-drawer-title]');
      const b = clone.querySelector('[data-pos-drawer-badge]');
      const d = clone.querySelector('[data-pos-drawer-desc]');
      if (t) t.textContent = row.dataset.title || '';
      if (b) b.textContent = row.dataset.badge || '';
      if (d) d.textContent = row.dataset.detail || '';
    });
  }
})();
