/**
 * GEENIX - Homepage Scroll-Craft Choreography  |  assets/js/scroll-home.js
 * Loaded only on / | Pure Vanilla JS | Zero innerHTML | Zero data: URIs
 * Strictly CSP-safe | Respects prefers-reduced-motion & fine-pointer gating
 */
'use strict';

(() => {
  const init = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

    const heroStage = document.querySelector('[data-hero-stage]');
    const compareStage = document.querySelector('[data-compare-stage]');
    const compareRange = document.getElementById('compare-range');
    const compareLiveImg = document.getElementById('compare-live-img');
    const compareLiveLabel = document.getElementById('compare-live-label');
    const compareStatus = document.getElementById('compare-status');
    const compareModeBtns = Array.from(document.querySelectorAll('.compare-mode-btn'));
    const compareCarryBtn = document.getElementById('compare-carry-btn');

    const stepsSection = document.getElementById('about');
    const stepsWrap = document.getElementById('steps-wrap');
    const stepItems = stepsWrap ? Array.from(stepsWrap.querySelectorAll('.step-item')) : [];

    const cform = document.getElementById('cform');
    const carryBanner = document.getElementById('home-carry-banner');
    const carryText = document.getElementById('home-carry-text');
    const carryClear = document.getElementById('home-carry-clear');
    const pickBtns = Array.from(document.querySelectorAll('.svc-pick-btn[data-pick-goal]'));
    const goalRadios = cform ? Array.from(cform.querySelectorAll('input[name="project_goal"]')) : [];

    const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

    /* ── Carry-Through Project Selection (#services / #build-compare -> #contact) ── */
    const syncPickedState = (goalValue) => {
      pickBtns.forEach((btn) => {
        const active = Boolean(goalValue) && btn.dataset.pickGoal === goalValue;
        btn.setAttribute('aria-pressed', String(active));
        btn.textContent = active ? 'Selected' : 'Select for quote';
        const tile = btn.closest('.svc-tile');
        if (tile) tile.classList.toggle('is-picked', active);
      });

      if (carryBanner && carryText) {
        if (goalValue) {
          carryText.textContent = `${goalValue} added to your inquiry`;
          carryBanner.hidden = false;
        } else {
          carryBanner.hidden = true;
        }
      }
    };

    const applyGoalToForm = (goalValue, shouldScroll = true) => {
      if (!goalValue) return;
      const matchRadio = goalRadios.find((r) => r.value === goalValue);
      if (matchRadio) matchRadio.checked = true;
      syncPickedState(goalValue);

      if (shouldScroll) {
        const target = document.getElementById('contact');
        if (target && typeof window.__geenixScrollTo === 'function') {
          window.__geenixScrollTo(target, '#contact');
        } else if (target) {
          target.scrollIntoView({ behavior: prefersReduced.matches ? 'auto' : 'smooth' });
        }
      }
    };

    pickBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyGoalToForm(btn.dataset.pickGoal || '', true);
      });
    });

    goalRadios.forEach((radio) => {
      radio.addEventListener('change', () => {
        if (radio.checked) syncPickedState(radio.value);
      });
    });

    carryClear?.addEventListener('click', () => {
      goalRadios.forEach((r) => { r.checked = false; });
      syncPickedState('');
    });

    cform?.addEventListener('reset', () => {
      setTimeout(() => syncPickedState(''), 0);
    });

    /* ── Interactive Design Preview -> Live Build Comparator ── */
    let manualSplit = false;
    let activeGoal = 'Business website';
    let lastRenderedSplit = 0.5;

    const setSplit = (ratio, updateInput = true) => {
      const clamped = clamp(ratio, 0.12, 0.88);
      lastRenderedSplit = clamped;
      if (compareStage) {
        compareStage.style.setProperty('--split', clamped.toFixed(3));
      }
      if (updateInput && compareRange) {
        compareRange.value = String(Math.round(clamped * 100));
      }
    };

    if (compareRange) {
      const onRangeInput = () => {
        manualSplit = true;
        const pct = Number(compareRange.value) || 50;
        setSplit(pct / 100, false);
        if (compareStatus) {
          compareStatus.textContent = `Showing ${Math.round(pct)}% design preview`;
        }
      };
      compareRange.addEventListener('input', onRangeInput);
      compareRange.addEventListener('change', onRangeInput);
      compareRange.addEventListener('pointerdown', () => { manualSplit = true; });
    }

    compareModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        compareModeBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        if (compareLiveImg && btn.dataset.liveSrc) {
          compareLiveImg.src = btn.dataset.liveSrc;
          if (btn.dataset.liveAlt) compareLiveImg.alt = btn.dataset.liveAlt;
        }
        if (compareLiveLabel && btn.dataset.liveLabel) {
          compareLiveLabel.textContent = btn.dataset.liveLabel;
        }
        activeGoal = btn.dataset.goal || 'Business website';
        if (compareStatus) {
          compareStatus.textContent = `Comparing design preview with ${btn.textContent.trim()}`;
        }
      });
    });

    compareCarryBtn?.addEventListener('click', () => {
      applyGoalToForm(activeGoal, true);
    });

    /* ── Shared Scroll + Pointer Choreography (Single rAF Loop, Zero Idle CPU) ── */
    let rafId = 0;
    let pointerX = 0;
    let pointerY = 0;

    const STEP_THRESHOLDS = [0.05, 0.30, 0.55, 0.78];

    const render = () => {
      rafId = 0;
      if (document.hidden) return;
      const vh = window.innerHeight || 1;
      const reduced = prefersReduced.matches;

      // 1. Hero 3-Plane Depth
      if (heroStage) {
        if (reduced) {
          heroStage.style.setProperty('--hero-p', '0');
          heroStage.style.setProperty('--hero-mx', '0');
          heroStage.style.setProperty('--hero-my', '0');
        } else {
          const rect = heroStage.getBoundingClientRect();
          const heroP = clamp(-rect.top / Math.max(rect.height + 160, 1), -0.25, 1.15);
          heroStage.style.setProperty('--hero-p', heroP.toFixed(3));
          if (finePointer.matches) {
            heroStage.style.setProperty('--hero-mx', pointerX.toFixed(3));
            heroStage.style.setProperty('--hero-my', pointerY.toFixed(3));
          } else {
            heroStage.style.setProperty('--hero-mx', '0');
            heroStage.style.setProperty('--hero-my', '0');
          }
        }
      }

      // 2. Scroll-Driven Comparator Sweep (yields permanently once user interacts)
      if (compareStage && !manualSplit) {
        if (reduced) {
          if (Math.abs(lastRenderedSplit - 0.5) > 0.002) setSplit(0.5, true);
        } else {
          const rect = compareStage.getBoundingClientRect();
          const p = clamp((vh * 0.9 - rect.top) / Math.max(vh * 0.85, 1), 0, 1);
          const sweep = 0.76 - p * 0.52;
          setSplit(sweep, true);
        }
      }

      // 3. Connected 4-Step Timeline Rail
      if (stepsWrap && stepsSection) {
        if (reduced) {
          stepsWrap.style.setProperty('--steps-p', '1');
          stepItems.forEach((el) => el.classList.add('is-reached'));
        } else {
          const rect = stepsSection.getBoundingClientRect();
          const sp = clamp((vh * 0.88 - rect.top) / Math.max(rect.height * 0.72, 1), 0, 1);
          stepsWrap.style.setProperty('--steps-p', sp.toFixed(3));
          stepItems.forEach((el, idx) => {
            el.classList.toggle('is-reached', sp >= (STEP_THRESHOLDS[idx] ?? 0.5));
          });
        }
      }
    };

    const scheduleRender = () => {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(render);
      }
    };

    window.addEventListener('scroll', scheduleRender, { passive: true });
    window.addEventListener('resize', scheduleRender, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) scheduleRender();
    });
    prefersReduced.addEventListener('change', scheduleRender);

    if (heroStage) {
      heroStage.addEventListener('pointermove', (e) => {
        if (!finePointer.matches || prefersReduced.matches) return;
        const rect = heroStage.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        pointerX = clamp(((e.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
        pointerY = clamp(((e.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
        scheduleRender();
      }, { passive: true });

      heroStage.addEventListener('pointerleave', () => {
        pointerX = 0;
        pointerY = 0;
        scheduleRender();
      }, { passive: true });
    }

    // Initial paint
    setSplit(0.5, true);
    render();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
