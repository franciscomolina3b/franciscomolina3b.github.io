(() => {
  const grid = document.querySelector('[data-reels-grid]');
  if (!grid) return;

  const toolbar = document.querySelector('[data-reels-toolbar]');
  const searchInput = document.querySelector('[data-reels-search]');
  const clearBtn = document.querySelector('[data-reels-clear]');
  const statusEl = document.querySelector('[data-reels-status]');
  const emptyEl = document.querySelector('[data-reels-empty]');
  const emptyTextEl = document.querySelector('[data-reels-empty-text]');
  const resetBtn = document.querySelector('[data-reels-reset]');
  const paginationEl = document.querySelector('[data-reels-pagination]');

  const PAGE_SIZE = Math.max(1, Number(grid.dataset.pageSize) || 30);
  const prefersReduced = window.FM
    ? window.FM.prefersReduced
    : window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const normalize = (value = '') =>
    String(value)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

  const cards = Array.from(grid.querySelectorAll('.reel-card')).map((el) => {
    const title = el.querySelector('h3')?.textContent || '';
    const tags = el.querySelector('.reel-tags')?.textContent || '';
    const desc = el.querySelector('p')?.textContent || '';
    return {
      el,
      searchText: normalize(`${title} ${tags} ${desc}`)
    };
  });

  let currentQuery = '';
  let currentPage = 1;

  const buildPageItems = (page, totalPages) => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const items = [1];
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);

    if (start > 2) items.push('ellipsis');
    for (let p = start; p <= end; p++) items.push(p);
    if (end < totalPages - 1) items.push('ellipsis');
    items.push(totalPages);
    return items;
  };

  const renderPagination = (total, totalPages) => {
    if (!paginationEl) return;
    if (total === 0) {
      paginationEl.hidden = true;
      paginationEl.replaceChildren();
      return;
    }

    paginationEl.hidden = false;
    const frag = document.createDocumentFragment();

    const createBtn = (label, targetPage, { disabled = false, active = false, ariaLabel = '' } = {}) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `reels-page-btn${active ? ' is-active' : ''}`;
      btn.textContent = label;
      if (ariaLabel) btn.setAttribute('aria-label', ariaLabel);
      if (active) btn.setAttribute('aria-current', 'page');
      btn.disabled = disabled;
      if (!disabled && !active) {
        btn.addEventListener('click', () => {
          currentPage = targetPage;
          render(true);
        });
      }
      return btn;
    };

    frag.appendChild(
      createBtn('← Anterior', currentPage - 1, {
        disabled: currentPage <= 1,
        ariaLabel: 'Página anterior de reels'
      })
    );

    buildPageItems(currentPage, totalPages).forEach((item) => {
      if (item === 'ellipsis') {
        const span = document.createElement('span');
        span.className = 'reels-page-ellipsis';
        span.textContent = '…';
        span.setAttribute('aria-hidden', 'true');
        frag.appendChild(span);
        return;
      }

      frag.appendChild(
        createBtn(String(item), item, {
          active: item === currentPage,
          ariaLabel: `Página ${item}`
        })
      );
    });

    frag.appendChild(
      createBtn('Siguiente →', currentPage + 1, {
        disabled: currentPage >= totalPages,
        ariaLabel: 'Página siguiente de reels'
      })
    );

    const info = document.createElement('span');
    info.className = 'reels-page-info';
    info.textContent = `Página ${currentPage} de ${totalPages} · ${PAGE_SIZE} por página`;
    frag.appendChild(info);

    paginationEl.replaceChildren(frag);
  };

  const render = (shouldScroll = false) => {
    const trimmed = currentQuery.trim();
    const tokens = normalize(trimmed).split(/\s+/).filter(Boolean);

    const filtered = tokens.length === 0
      ? cards
      : cards.filter((item) => tokens.every((token) => item.searchText.includes(token)));

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    currentPage = Math.min(Math.max(1, currentPage), totalPages);

    const start = (currentPage - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    const visibleSet = new Set(filtered.slice(start, end).map((item) => item.el));

    cards.forEach(({ el }) => {
      const show = visibleSet.has(el);
      el.hidden = !show;
      if (show) {
        el.classList.add('is-visible');
      }
    });

    if (clearBtn) {
      clearBtn.hidden = trimmed.length === 0;
    }

    if (statusEl) {
      if (total === 0) {
        statusEl.textContent = `0 resultados para «${trimmed}»`;
      } else if (trimmed.length > 0) {
        const base = `${total} ${total === 1 ? 'resultado' : 'resultados'} para «${trimmed}»`;
        statusEl.textContent = totalPages > 1 ? `${base} · Página ${currentPage} de ${totalPages}` : base;
      } else if (totalPages > 1) {
        statusEl.textContent = `Mostrando ${start + 1}–${Math.min(end, total)} de ${total} reels`;
      } else {
        statusEl.textContent = `Mostrando ${total} reels`;
      }
    }

    if (emptyEl) {
      emptyEl.hidden = total > 0;
      if (emptyTextEl && total === 0) {
        emptyTextEl.textContent = `No se encontraron reels que coincidan con «${trimmed}».`;
      }
    }

    renderPagination(total, totalPages);

    if (shouldScroll && toolbar) {
      toolbar.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start'
      });
    }
  };

  const resetSearch = () => {
    currentQuery = '';
    currentPage = 1;
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
    }
    render(false);
  };

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      currentQuery = searchInput.value;
      currentPage = 1;
      render(false);
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchInput.value) {
        e.preventDefault();
        resetSearch();
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', resetSearch);
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', resetSearch);
  }

  render(false);
})();
