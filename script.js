/* ARM嵌入式实验室 — 交互与视觉特效
   所有效果都是渐进增强：即使脚本不可用，页面内容仍然完整可读。 */
'use strict';

(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const root = document.documentElement;

  /* ---------------------------------------------------------------- nav */
  const nav = document.querySelector('#nav');
  const menuToggle = document.querySelector('.menu-toggle');
  const header = document.querySelector('header');

  const closeNav = () => {
    if (!nav || !menuToggle) return;
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  };

  if (nav && menuToggle) {
    menuToggle.addEventListener('click', () => {
      const opened = nav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(opened));
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNav));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeNav();
    });
    document.addEventListener('click', event => {
      if (!nav.classList.contains('open')) return;
      if (nav.contains(event.target) || menuToggle.contains(event.target)) return;
      closeNav();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1080) closeNav();
    });
  }

  /* --------------------------------------------------------------- year */
  document.querySelectorAll('#year, [data-year]').forEach(node => {
    node.textContent = String(new Date().getFullYear());
  });

  /* ------------------------------------------------------ scroll status */
  const progressBar = document.querySelector('.scroll-progress span');
  let scrollQueued = false;
  const updateScroll = () => {
    scrollQueued = false;
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (progressBar) progressBar.style.transform = `scaleX(${ratio})`;
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(updateScroll);
  }, { passive: true });
  updateScroll();

  /* ------------------------------------------------------------ filters */
  const filterButtons = document.querySelectorAll('[data-filter]');
  if (filterButtons.length) {
    filterButtons.forEach(button => {
      button.addEventListener('click', () => {
        filterButtons.forEach(other => {
          const isCurrent = other === button;
          other.classList.toggle('selected', isCurrent);
          other.setAttribute('aria-pressed', String(isCurrent));
        });
        document.querySelectorAll('[data-type]').forEach(row => {
          row.hidden = button.dataset.filter !== 'all' && row.dataset.type !== button.dataset.filter;
        });
        document.querySelectorAll('[data-filter]').forEach(() => closeNav());
      });
    });
  }

  /* ------------------------------------------------------------- reveal */
  const animateEntrance = (element, delay = 0) => {
    if (reducedMotion.matches || typeof element.animate !== 'function') return;
    element.animate(
      [
        { opacity: 0, transform: 'translateY(18px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ],
      { duration: 620, delay, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'none' }
    );
  };

  const entranceTargets = document.querySelectorAll(
    '.portal-card, .research-card, .cap-card, .path-card, .fact-card, .learn-card, ' +
    '.equipment-card, .person-card, .member-cohort, .cohort, .roadmap-card, ' +
    '.work-list article, .tech-detail, .checklist-panel, .join-panel, .quote-panel, ' +
    '.stats-strip, .outcome-panel, .section-heading, .module-head, .subsection-heading'
  );

  if ('IntersectionObserver' in window && entranceTargets.length) {
    const observer = new IntersectionObserver(entries => {
      let order = 0;
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        animateEntrance(entry.target, Math.min(order++ * 55, 200));
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    entranceTargets.forEach(element => observer.observe(element));
  }

  // Re-animate after filtering the achievements list.
  if (filterButtons.length) {
    filterButtons.forEach(button => {
      button.addEventListener('click', () => {
        document.querySelectorAll('.work-list article:not([hidden])').forEach((row, index) => {
          animateEntrance(row, Math.min(index * 35, 150));
        });
      });
    });
  }

  /* ------------------------------------------------------------ counters */
  const counters = document.querySelectorAll('[data-count]');
  const runCounter = node => {
    const target = Number(node.dataset.count);
    if (!Number.isFinite(target) || target <= 0) return;
    if (reducedMotion.matches) {
      node.textContent = String(target);
      return;
    }
    const duration = 1100;
    const start = performance.now();
    const step = now => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      node.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(step);
      else node.textContent = String(target);
    };
    node.textContent = '0';
    requestAnimationFrame(step);
  };
  if (counters.length && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        counterObserver.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(node => counterObserver.observe(node));
  }

  /* ------------------------------------------------------ pointer light */
  const lightSurfaces = document.querySelectorAll(
    '.portal-card, .research-card, .cap-card, .path-card, .fact-card, .learn-card, ' +
    '.equipment-card, .person-card, .member-cohort, .cohort, .work-list article, ' +
    '.tech-detail, .checklist-panel, .join-panel, .quote-panel, .stats-strip, ' +
    '.outcome-panel, .roadmap-card'
  );
  lightSurfaces.forEach(surface => {
    surface.classList.add('fx-surface');
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;
    surface.addEventListener('pointermove', event => {
      if (!finePointer.matches || reducedMotion.matches || event.pointerType === 'touch') return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const rect = surface.getBoundingClientRect();
        surface.style.setProperty('--light-x', `${pointerX - rect.left}px`);
        surface.style.setProperty('--light-y', `${pointerY - rect.top}px`);
        surface.classList.add('fx-lit');
      });
    });
    surface.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame);
      frame = 0;
      surface.classList.remove('fx-lit');
    });
  });

  /* ------------------------------------------------------------ tilt art */
  const tiltTarget = document.querySelector('[data-tilt]');
  if (tiltTarget && finePointer.matches && !reducedMotion.matches) {
    let tiltFrame = 0;
    tiltTarget.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      if (tiltFrame) return;
      tiltFrame = requestAnimationFrame(() => {
        tiltFrame = 0;
        const rect = tiltTarget.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        tiltTarget.style.transform =
          `perspective(1000px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg)`;
      });
    });
    tiltTarget.addEventListener('pointerleave', () => {
      tiltTarget.style.transform = '';
    });
  }

  /* ------------------------------------------------------- background fx */
  const canvas = document.getElementById('fx-bg');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const pointer = { x: -9999, y: -9999, active: false };
    let width = 0;
    let height = 0;
    let points = [];
    let frame = 0;
    let running = false;

    const buildPoints = () => {
      const density = window.innerWidth < 700 ? 19000 : 15000;
      const count = Math.max(14, Math.min(58, Math.round((width * height) / density)));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.2 + 0.5,
        a: Math.random() * 0.35 + 0.18
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildPoints();
      draw(0);
    };

    const draw = () => {
      frame = 0;
      ctx.clearRect(0, 0, width, height);

      const maxDist = width < 700 ? 115 : 150;
      for (let i = 0; i < points.length; i += 1) {
        const p = points[i];
        if (!reducedMotion.matches) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
          if (p.y < -20) p.y = height + 20;
          if (p.y > height + 20) p.y = -20;
        }
        for (let j = i + 1; j < points.length; j += 1) {
          const q = points[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist > maxDist) continue;
          const alpha = (1 - dist / maxDist) * 0.14;
          ctx.strokeStyle = `rgba(94, 231, 245, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }

      if (pointer.active && finePointer.matches) {
        points.forEach(p => {
          const dist = Math.hypot(p.x - pointer.x, p.y - pointer.y);
          if (dist > 190) return;
          const alpha = (1 - dist / 190) * 0.32;
          ctx.strokeStyle = `rgba(95, 242, 196, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        });
      }

      points.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(148, 226, 240, ${p.a.toFixed(3)})`;
        ctx.fill();
      });

      if (running && !reducedMotion.matches) frame = requestAnimationFrame(draw);
    };

    const start = () => {
      if (running || reducedMotion.matches) return;
      running = true;
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const stop = () => {
      running = false;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', event => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    }, { passive: true });
    window.addEventListener('pointerleave', () => { pointer.active = false; });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) {
        stop();
        draw(0);
      } else {
        start();
      }
    });

    resize();
    start();
  }

  /* --------------------------------------------------------- copy e-mail */
  const copyButtons = document.querySelectorAll('[data-copy]');
  if (copyButtons.length) {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    let toastTimer = 0;
    const showToast = message => {
      toast.textContent = message;
      toast.classList.add('show');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove('show'), 1800);
    };
    const legacyCopy = text => {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.cssText = 'position:fixed;top:-200px;left:0;opacity:0';
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (error) { ok = false; }
      area.remove();
      return ok;
    };
    copyButtons.forEach(button => {
      button.addEventListener('click', async () => {
        const text = button.dataset.copy || button.textContent.trim();
        let ok = false;
        if (navigator.clipboard && window.isSecureContext) {
          try {
            await navigator.clipboard.writeText(text);
            ok = true;
          } catch (error) {
            ok = legacyCopy(text);
          }
        } else {
          ok = legacyCopy(text);
        }
        showToast(ok ? `已复制：${text}` : `请手动复制：${text}`);
      });
    });
  }

  /* --------------------------------------------------------- self-check */
  const checklist = document.querySelector('[data-checklist]');
  if (checklist) {
    const boxes = Array.from(checklist.querySelectorAll('input[type="checkbox"]'));
    const bar = document.querySelector('[data-progress-bar]');
    const label = document.querySelector('[data-progress-text]');
    const progress = document.querySelector('.progress[role="progressbar"]');
    const reset = document.querySelector('[data-check-reset]');
    const storageKey = 'arm-lab-learning-checklist-v1';
    let saved = {};

    try {
      saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {};
    } catch (error) {
      saved = {};
    }

    const persist = () => {
      const data = {};
      boxes.forEach(box => { data[box.id] = box.checked; });
      try { localStorage.setItem(storageKey, JSON.stringify(data)); } catch (error) { /* ignore */ }
    };

    const update = () => {
      const done = boxes.filter(box => box.checked).length;
      const percent = boxes.length ? Math.round((done / boxes.length) * 100) : 0;
      if (bar) bar.style.width = `${percent}%`;
      if (label) label.textContent = `${done} / ${boxes.length} · ${percent}%`;
      if (progress) progress.setAttribute('aria-valuenow', String(percent));
    };

    boxes.forEach(box => {
      if (saved[box.id]) box.checked = true;
      box.addEventListener('change', () => {
        persist();
        update();
      });
    });

    if (reset) {
      reset.addEventListener('click', () => {
        boxes.forEach(box => { box.checked = false; });
        persist();
        update();
        if (reset.tagName === 'BUTTON') reset.blur();
      });
    }

    update();
  }

  /* ------------------------------------------------- reduced-motion sync */
  reducedMotion.addEventListener('change', event => {
    if (!event.matches) return;
    lightSurfaces.forEach(surface => surface.classList.remove('fx-lit'));
  });

  root.classList.add('js-ready');
})();
