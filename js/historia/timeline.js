(() => {
  const timeline = document.querySelector('[data-historia-timeline]');
  const data = window.FM_HISTORIA_DATA;
  if (!timeline || !data) return;

  const FM = window.FM || {};
  const prefersReduced = Boolean(FM.prefersReduced);
  const { curvePoints, dateAnchors, milestones } = data;

  const VIEW_W = 1280;
  const X_MIN = 80;
  const TODAY_X = 1120;
  const X_MAX = 1244;

  const svg = timeline.querySelector('.historia-chart-svg');
  const clipRect = timeline.querySelector('[data-timeline-clip-rect]');
  const cursorLine = timeline.querySelector('[data-timeline-cursor]');
  const pulseDot = timeline.querySelector('[data-timeline-pulse]');
  const activeDot = timeline.querySelector('[data-timeline-dot]');
  const tooltip = timeline.querySelector('[data-timeline-tooltip]');
  const tooltipLabel = timeline.querySelector('[data-tooltip-label]');
  const tooltipValue = timeline.querySelector('[data-tooltip-value]');
  const storyEl = timeline.querySelector('[data-timeline-story]');
  const storyMeta = timeline.querySelector('[data-story-meta]');
  const storyTitle = timeline.querySelector('[data-story-title]');
  const storyBody = timeline.querySelector('[data-story-body]');
  const storyHighlights = timeline.querySelector('[data-story-highlights]');
  const nodes = timeline.querySelectorAll('[data-timeline-node]');
  const stepBtns = timeline.querySelectorAll('[data-timeline-step]');

  const getCurveY = (targetX) => {
    if (targetX <= curvePoints[0][0]) return curvePoints[0][1];
    for (let i = 1; i < curvePoints.length; i++) {
      const [x1, y1] = curvePoints[i - 1];
      const [x2, y2] = curvePoints[i];
      if (targetX <= x2) {
        return y1 + (y2 - y1) * ((targetX - x1) / (x2 - x1));
      }
    }
    return curvePoints[curvePoints.length - 1][1];
  };

  const getDateLabel = (x) => {
    let best = dateAnchors[0];
    let bestDist = Infinity;
    for (let i = 0; i < dateAnchors.length; i++) {
      const d = Math.abs(x - dateAnchors[i].x);
      if (d < bestDist) {
        bestDist = d;
        best = dateAnchors[i];
      }
    }
    return best.label;
  };

  const getStageIndex = (x) => {
    for (let i = 0; i < milestones.length; i++) {
      if (x <= milestones[i].maxX) return i;
    }
    return milestones.length - 1;
  };

  const renderList = (container, tagName, items) => {
    if (!container) return;
    container.replaceChildren(
      ...items.map((text) => {
        const el = document.createElement(tagName);
        el.textContent = text;
        return el;
      })
    );
  };

  let currentX = TODAY_X;
  let targetPointerX = TODAY_X;
  let currentStage = 7;
  let tweenRaf = null;
  let scrubRaf = null;
  let storyAnims = [];

  const updateCursorAtX = (rawX, animateText) => {
    const x = Math.min(X_MAX, Math.max(X_MIN, rawX));
    currentX = x;
    const y = getCurveY(x);

    if (clipRect) clipRect.setAttribute('width', String(Math.min(TODAY_X, x)));
    if (cursorLine) {
      cursorLine.setAttribute('x1', String(x));
      cursorLine.setAttribute('x2', String(x));
    }
    if (pulseDot) {
      pulseDot.setAttribute('cx', String(x));
      pulseDot.setAttribute('cy', String(y));
    }
    if (activeDot) {
      activeDot.setAttribute('cx', String(x));
      activeDot.setAttribute('cy', String(y));
    }

    const stageIdx = getStageIndex(x);
    const stage = milestones[stageIdx];

    if (tooltip) {
      const pct = Math.min(90, Math.max(12, (x / VIEW_W) * 100));
      tooltip.style.left = `${pct.toFixed(2)}%`;
    }
    if (tooltipLabel) tooltipLabel.textContent = getDateLabel(x);
    if (tooltipValue) tooltipValue.textContent = stage.tag;

    if (stageIdx !== currentStage) {
      const dir = stageIdx > currentStage ? 1 : -1;
      currentStage = stageIdx;
      timeline.dataset.activeIndex = String(stageIdx);

      if (storyMeta) storyMeta.textContent = stage.meta;
      if (storyTitle) storyTitle.textContent = stage.title;
      renderList(storyBody, 'p', stage.paragraphs);
      renderList(storyHighlights, 'li', stage.highlights);

      nodes.forEach((el) => {
        el.classList.toggle('is-active', el.dataset.timelineNode === String(stageIdx));
      });

      stepBtns.forEach((btn) => {
        const active = btn.dataset.timelineStep === String(stageIdx);
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      if (animateText && storyEl && typeof storyEl.animate === 'function' && !prefersReduced) {
        storyAnims.forEach((a) => a.cancel());
        storyAnims = [];

        const targets = [
          storyMeta,
          storyTitle,
          storyBody,
          ...(storyHighlights ? Array.from(storyHighlights.children) : [])
        ].filter(Boolean);

        targets.forEach((el, idx) => {
          if (typeof el.animate !== 'function') return;
          storyAnims.push(
            el.animate(
              [
                { opacity: 0, transform: `translate3d(${dir * 12}px, 4px, 0)` },
                { opacity: 1, transform: 'translate3d(0, 0, 0)' }
              ],
              {
                duration: 300,
                delay: Math.min(idx * 40, 140),
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                fill: 'both'
              }
            )
          );
        });
      }
    }
  };

  const tweenToX = (targetX, duration = 420) => {
    if (tweenRaf) cancelAnimationFrame(tweenRaf);
    if (scrubRaf) {
      cancelAnimationFrame(scrubRaf);
      scrubRaf = null;
    }
    const startX = currentX;
    if (prefersReduced || duration <= 0) {
      updateCursorAtX(targetX, false);
      return;
    }

    const startTime = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      updateCursorAtX(startX + (targetX - startX) * eased, true);
      if (t < 1) {
        tweenRaf = requestAnimationFrame(step);
      } else {
        tweenRaf = null;
      }
    };
    tweenRaf = requestAnimationFrame(step);
  };

  const runDampedScrub = () => {
    const diff = targetPointerX - currentX;
    if (Math.abs(diff) < 0.6) {
      updateCursorAtX(targetPointerX, true);
      scrubRaf = null;
      return;
    }
    updateCursorAtX(currentX + diff * 0.28, true);
    scrubRaf = requestAnimationFrame(runDampedScrub);
  };

  const scrubFromPointer = (clientX) => {
    if (!svg) return;
    if (tweenRaf) {
      cancelAnimationFrame(tweenRaf);
      tweenRaf = null;
    }
    const rect = svg.getBoundingClientRect();
    if (!rect.width) return;
    const svgX = ((clientX - rect.left) / rect.width) * VIEW_W;
    targetPointerX = Math.min(X_MAX, Math.max(X_MIN, svgX));
    if (!scrubRaf) scrubRaf = requestAnimationFrame(runDampedScrub);
  };

  if (svg) {
    svg.addEventListener('pointermove', (e) => scrubFromPointer(e.clientX));
    svg.addEventListener('pointerdown', (e) => scrubFromPointer(e.clientX));
  }

  nodes.forEach((node) => {
    node.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = Number(node.dataset.timelineNode);
      if (milestones[idx]) tweenToX(milestones[idx].x, 420);
    });
  });

  stepBtns.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.timelineStep);
      if (milestones[idx]) tweenToX(milestones[idx].x, 420);
    });

    btn.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const nextIdx = (i + (e.key === 'ArrowRight' ? 1 : -1) + stepBtns.length) % stepBtns.length;
      stepBtns[nextIdx].focus();
      tweenToX(milestones[nextIdx].x, 420);
    });
  });

  if (FM.lockMaxHeight && storyEl) {
    FM.lockMaxHeight(storyEl, document.body, milestones, (clone, m) => {
      const cMeta = clone.querySelector('[data-story-meta]');
      const cTitle = clone.querySelector('[data-story-title]');
      const cBody = clone.querySelector('[data-story-body]');
      const cHl = clone.querySelector('[data-story-highlights]');
      if (cMeta) cMeta.textContent = m.meta;
      if (cTitle) cTitle.textContent = m.title;
      renderList(cBody, 'p', m.paragraphs);
      renderList(cHl, 'li', m.highlights);
    });
  }

  let timelineAnimated = false;
  const startEntrance = () => {
    if (timelineAnimated) return;
    timelineAnimated = true;
    if (prefersReduced) {
      updateCursorAtX(TODAY_X, false);
      return;
    }
    currentX = X_MIN;
    updateCursorAtX(X_MIN, false);
    tweenToX(TODAY_X, 1300);
  };

  if (FM.observeOnce) {
    FM.observeOnce(timeline, startEntrance, { threshold: 0.25 });
  } else {
    startEntrance();
  }
})();
