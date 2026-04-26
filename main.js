function setupMatrixTitle() {
  const title = document.getElementById('matrix-title');
  if (!title) return null;
  const text = title.innerText;
  title.innerHTML = text.split('').map((char) => `<span>${char}</span>`).join('');
  return Array.from(title.querySelectorAll('span'));
}

function setupContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const statusEl = document.getElementById('contact-status');
  const submitBtn = form.querySelector('[data-contact-submit="1"]');

  function setStatus(kind, msg) {
    if (!statusEl) return;
    statusEl.classList.remove('is-success', 'is-error');
    if (kind === 'success') statusEl.classList.add('is-success');
    if (kind === 'error') statusEl.classList.add('is-error');
    statusEl.textContent = msg || '';
  }

  if (statusEl && !statusEl.textContent) setStatus('', '');

  form.addEventListener('submit', async (e) => {
    const action = form.getAttribute('action') || '';
    if (!action || action.includes('YOUR_ID_HERE')) {
      return;
    }

    e.preventDefault();

    if (submitBtn) submitBtn.disabled = true;
    setStatus('', 'TRANSMITTING...');

    try {
      const formData = new FormData(form);
      const res = await fetch(action, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' },
      });

      if (res.ok) {
        form.reset();
        setStatus(
          'success',
          'CHANNEL_CONFIRMED.\nNEXT: I\'LL_REPLY_WITH_SCOPE + TIMELINE.\nEXPECT_RESPONSE_24-48H.'
        );
      } else {
        setStatus('error', 'TRANSMIT_FAILED. TRY_AGAIN_OR_EMAIL_DIRECT.');
      }
    } catch {
      setStatus('error', 'NETWORK_ERROR. TRY_AGAIN.');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

function createSingleCharGlitch(pageGlitchTargets) {
  return function glitchAnySingleCharacter() {
    if (!pageGlitchTargets.length) return;

    const target = pageGlitchTargets[Math.floor(Math.random() * pageGlitchTargets.length)];
    if (!target || target.dataset.glitching === '1') return;

    const originalText = target.textContent;
    if (!originalText || originalText.trim().length < 2) return;

    const validIndexes = [];
    for (let i = 0; i < originalText.length; i += 1) {
      const ch = originalText[i];
      if (ch !== ' ' && ch !== '\n' && ch !== '\t') validIndexes.push(i);
    }
    if (!validIndexes.length) return;

    const idx = validIndexes[Math.floor(Math.random() * validIndexes.length)];
    const chars = '!@#$%^&*';
    const replacement = chars[Math.floor(Math.random() * chars.length)];

    target.dataset.glitching = '1';
    target.textContent = `${originalText.slice(0, idx)}${replacement}${originalText.slice(idx + 1)}`;

    setTimeout(() => {
      target.textContent = originalText;
      delete target.dataset.glitching;
    }, 210);
  };
}

function setupCursorGlow() {
  const glow = document.getElementById('cursor-glow');
  if (!glow) return;

  document.addEventListener('mousemove', (e) => {
    glow.style.left = `${e.clientX}px`;
    glow.style.top = `${e.clientY}px`;
  });
}

function setupControls() {
  const btnChaos = document.getElementById('toggle-chaos');
  const btnScan = document.getElementById('toggle-scan');
  const scanlines = document.getElementById('scanline-layer');

  const state = {
    chaosEnabled: true,
  };

  if (btnChaos) {
    btnChaos.onclick = () => {
      state.chaosEnabled = !state.chaosEnabled;
      btnChaos.innerText = state.chaosEnabled ? 'ENABLED' : 'DISABLED';
      btnChaos.style.color = state.chaosEnabled ? '#10b981' : '#ef4444';
    };
  }

  if (btnScan && scanlines) {
    btnScan.onclick = () => {
      const isVisible = scanlines.style.display !== 'none';
      scanlines.style.display = isVisible ? 'none' : 'block';
      btnScan.innerText = isVisible ? 'DISABLED' : 'ENABLED';
      btnScan.style.color = isVisible ? '#ef4444' : '#10b981';
    };
  }

  return state;
}

function setupChaosEngine({ letters, glitchAnySingleCharacter, state }) {
  if (!letters || !letters.length) return;

  function startChaos() {
    if (state.chaosEnabled) {
      const roll = Math.random();

      if (roll < 0.08) {
        const target = letters[Math.floor(Math.random() * letters.length)];
        const original = target.innerText;
        if (original !== ' ') {
          target.style.color = '#fff';
          target.innerText = '!@#$%^&*'[Math.floor(Math.random() * 8)];
          setTimeout(() => {
            target.innerText = original;
            target.style.color = '';
          }, 375);
        }
      }

      if (roll > 0.992) {
        document.body.classList.add('glitch-heavy');
        setTimeout(() => document.body.classList.remove('glitch-heavy'), 750);
      }

      if (roll > 0.955 && roll < 0.985) {
        glitchAnySingleCharacter();
      }

      const cards = document.querySelectorAll('.glitch-card');
      if (cards.length && roll > 0.92 && roll < 0.96) {
        const targetCard = cards[Math.floor(Math.random() * cards.length)];
        if (targetCard) {
          targetCard.classList.add('glitch-heavy');
          setTimeout(() => targetCard.classList.remove('glitch-heavy'), 400);
        }
      }
    }

    requestAnimationFrame(() => setTimeout(startChaos, 120));
  }

  startChaos();
}

function setupThemeSwitcher() {
  const themeButtons = document.querySelectorAll('.theme-btn');
  if (!themeButtons.length) return;

  const body = document.body;
  const validThemes = ['theme-hacker', 'theme-corporate', 'theme-minimal', 'theme-luxury'];
  const storageKey = 'precision-it-theme';

  function setActiveThemeButton(themeName) {
    themeButtons.forEach((item) => item.classList.toggle('active-theme', item.dataset.theme === themeName));
  }

  function applyTheme(themeName) {
    if (!validThemes.includes(themeName)) return;
    body.classList.remove(...validThemes);
    body.classList.add(themeName);
    setActiveThemeButton(themeName);
    try {
      localStorage.setItem(storageKey, themeName);
    } catch {
      // ignore
    }
  }

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      applyTheme(btn.dataset.theme);
    });
  });

  const resetThemeButton = document.getElementById('reset-theme');
  if (resetThemeButton) {
    resetThemeButton.addEventListener('click', (event) => {
      event.preventDefault();
      applyTheme('theme-hacker');
      try {
        localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
    });
  }

  try {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      applyTheme(stored);
    } else {
      setActiveThemeButton(validThemes.find((t) => body.classList.contains(t)) || 'theme-hacker');
    }
  } catch {
    setActiveThemeButton(validThemes.find((t) => body.classList.contains(t)) || 'theme-hacker');
  }
}

function setupPingSimulator() {
  const pingBox = document.getElementById('ping-output');
  if (!pingBox) return;

  const mode = pingBox.dataset.mode || 'ping';
  const intervalMs = Number(pingBox.dataset.intervalMs || 2500);

  setInterval(() => {
    let newLine = '';

    if (mode === 'build') {
      const sec = (Math.random() * 0.4 + 0.1).toFixed(2);
      const run = Math.floor(Math.random() * 300);
      newLine = `run=${run} status=PASS duration=${sec}s<br>`;
    } else {
      const host = pingBox.dataset.host || 'nodes.va.us';
      const min = Number(pingBox.dataset.min || 0.02);
      const max = Number(pingBox.dataset.max || 0.07);
      const time = (Math.random() * (max - min) + min).toFixed(3);
      const seq = Math.floor(Math.random() * 1000);
      newLine = `64 bytes from ${host}: seq=${seq} time=${time} ms<br>`;
    }

    pingBox.innerHTML = newLine + pingBox.innerHTML;
    const lines = pingBox.innerHTML.split('<br>');
    if (lines.length > 7) pingBox.innerHTML = lines.slice(0, 6).join('<br>');
  }, intervalMs);
}

function setupShowcaseViewportControls() {
  const frame = document.getElementById('viewport-frame');
  const viewportButtons = document.querySelectorAll('.viewport-btn');
  if (!frame || !viewportButtons.length) return;

  viewportButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      frame.style.maxWidth = btn.dataset.width;
    });
  });
}

function setupShowcaseAccordion() {
  const accordionToggle = document.querySelector('.accordion-toggle');
  const accordionContent = document.querySelector('.accordion-content');
  if (!accordionToggle || !accordionContent) return;

  accordionToggle.addEventListener('click', () => {
    accordionContent.classList.toggle('hidden');
  });
}

function setupShowcaseDemoMode() {
  const toggle = document.getElementById('demo-mode-toggle');
  if (!toggle) return;

  const body = document.body;
  const storageKey = 'precision-it-demo-mode';

  function apply(isEnabled) {
    body.classList.toggle('demo-mode', isEnabled);
    toggle.classList.toggle('active', isEnabled);
    toggle.innerText = isEnabled ? 'DISABLE_DEMO_MODE' : 'ENABLE_DEMO_MODE';
  }

  let enabled = false;
  try {
    enabled = localStorage.getItem(storageKey) === '1';
  } catch {
    enabled = false;
  }
  apply(enabled);

  toggle.addEventListener('click', () => {
    enabled = !body.classList.contains('demo-mode');
    apply(enabled);
    try {
      localStorage.setItem(storageKey, enabled ? '1' : '0');
    } catch {
      // ignore
    }
  });
}

function setupScanReveal() {
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  if (!('IntersectionObserver' in window)) return;

  const targets = Array.from(document.querySelectorAll('main, section'));
  if (!targets.length) return;

  targets.forEach((el) => el.classList.add('scan-reveal'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('scan-reveal--in');
        observer.unobserve(entry.target);
      });
    },
    { root: null, threshold: 0.18, rootMargin: '0px 0px -10% 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}

function setupNavCrumbPulse() {
  const crumb = document.querySelector('.nav-crumb');
  if (!crumb) return;

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  let timer = 0;
  function pulse() {
    crumb.classList.add('nav-pulse');
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(() => crumb.classList.remove('nav-pulse'), 560);
  }

  let rafId = 0;
  function onScroll() {
    if (rafId) return;
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      pulse();
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
}

function setupCommandBar() {
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  const body = document.body;
  if (!body) return;

  const existing = document.querySelector('.command-bar');
  if (existing) return;

  const hasContact = Boolean(document.getElementById('contact'));
  const contactHref = hasContact ? '#contact' : 'index.html#contact';

  const bar = document.createElement('div');
  bar.className = 'command-bar';

  const inner = document.createElement('div');
  inner.className = 'command-bar-inner';

  const status = document.createElement('div');
  status.className = 'command-status';
  status.innerText = '[ STATUS: ONLINE ]';

  const actions = document.createElement('div');
  actions.className = 'command-actions';

  const aContact = document.createElement('a');
  aContact.href = contactHref;
  aContact.className = 'primary magnetic';
  aContact.innerText = 'OPEN_CHANNEL';

  const aShowcase = document.createElement('a');
  aShowcase.href = 'showcase.html';
  aShowcase.className = 'magnetic';
  aShowcase.innerText = 'VIEW_SHOWCASE';

  actions.appendChild(aContact);
  actions.appendChild(aShowcase);

  inner.appendChild(status);
  inner.appendChild(actions);
  bar.appendChild(inner);
  body.appendChild(bar);

  function updateBodyClearance() {
    const mobile = window.matchMedia && window.matchMedia('(max-width: 480px)').matches;
    if (!mobile) {
      document.body.style.removeProperty('--command-bar-space');
      return;
    }
    if (!bar.classList.contains('is-visible') && !bar.classList.contains('is-docked')) {
      document.body.style.setProperty('--command-bar-space', '0px');
      return;
    }

    const rect = bar.getBoundingClientRect();
    const visibleHeight = Math.max(0, window.innerHeight - rect.top);
    const clearance = Math.round(visibleHeight + 18);
    document.body.style.setProperty('--command-bar-space', `${clearance}px`);
  }

  let dockTimer = 0;

  function scheduleDock() {
    if (dockTimer) window.clearTimeout(dockTimer);
    dockTimer = window.setTimeout(() => {
      if (!bar.classList.contains('is-visible')) return;
      if (bar.classList.contains('is-solid')) return;
      bar.classList.add('is-docked');
      updateBodyClearance();
    }, 5000);
  }

  function undock() {
    if (dockTimer) window.clearTimeout(dockTimer);
    dockTimer = 0;
    bar.classList.remove('is-docked');
    updateBodyClearance();
  }

  bar.addEventListener('mouseenter', () => {
    undock();
  });

  bar.addEventListener('mouseleave', () => {
    if (bar.classList.contains('is-visible') && !bar.classList.contains('is-solid')) {
      scheduleDock();
    }
  });

  let rafId = 0;
  function update() {
    rafId = 0;
    const y = window.scrollY || window.pageYOffset || 0;
    const shouldShow = y > 180;
    const wasVisible = bar.classList.contains('is-visible');
    bar.classList.toggle('is-visible', shouldShow);

    const viewportBottom = y + window.innerHeight;
    const docHeight = document.documentElement.scrollHeight;
    const atBottom = viewportBottom >= docHeight - 2;
    bar.classList.toggle('is-solid', atBottom);

    updateBodyClearance();

    if (!shouldShow) {
      undock();
      return;
    }

    if (atBottom) {
      undock();
      return;
    }

    if (!wasVisible && shouldShow) {
      undock();
      scheduleDock();
    }

    if (!bar.classList.contains('is-docked')) {
      scheduleDock();
    }
  }

  function onScroll() {
    if (rafId) return;
    rafId = window.requestAnimationFrame(update);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  update();
}

function setupMagneticHover() {
  const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  if (!finePointer) return;

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  const targets = Array.from(document.querySelectorAll('nav a, .command-bar a, button'));
  if (!targets.length) return;

  targets.forEach((el) => el.classList.add('magnetic'));

  const max = 6;
  targets.forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `translate3d(${Math.round(relX * max)}px, ${Math.round(relY * max)}px, 0)`;
    });

    const reset = () => {
      el.style.transform = 'translate3d(0, 0, 0)';
    };
    el.addEventListener('mouseleave', reset);
    el.addEventListener('blur', reset);
  });
}

function setupTypewriterSubtitles() {
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  const targets = Array.from(document.querySelectorAll('.flicker-text'));
  if (!targets.length) return;

  targets.forEach((el) => {
    if (el.dataset.typed === '1') return;
    const original = el.innerText;
    if (!original || original.length < 6) return;
    el.dataset.typed = '1';
    el.innerText = '';

    const textNode = document.createTextNode('');
    const cursor = document.createElement('span');
    cursor.className = 'type-cursor';
    cursor.innerText = '▮';
    el.appendChild(textNode);
    el.appendChild(cursor);

    let i = 0;
    const speed = 18;
    const tick = () => {
      i += 1;
      textNode.nodeValue = original.slice(0, i);
      if (i < original.length) {
        window.setTimeout(tick, speed);
      } else {
        window.setTimeout(() => cursor.remove(), 420);
      }
    };
    window.setTimeout(tick, 140);
  });
}

function setupSpecDrawers() {
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const panels = Array.from(document.querySelectorAll('main .terminal-border'));
  if (!panels.length) return;

  panels.forEach((panel) => {
    if (panel.tagName.toLowerCase() === 'a') return;
    if (panel.querySelector('.spec-drawer') || panel.querySelector('.spec-toggle')) return;

    const title = panel.querySelector('h2');
    if (!title) return;

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'spec-toggle';
    toggle.innerText = 'DETAILS';

    const drawer = document.createElement('div');
    drawer.className = 'spec-drawer hidden';

    const label = title.innerText.trim().replace(/\s+/g, '_');
    drawer.innerHTML = `<div>[ MODULE: ${label} ]</div><div>[ STATE: READY ]</div><div>[ OUTPUT: CLEAN_SCOPE + FAST_EXECUTION ]</div>`;

    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      const nextHidden = !drawer.classList.contains('hidden');
      drawer.classList.toggle('hidden');
      toggle.innerText = nextHidden ? 'DETAILS' : 'HIDE';
      if (!reduceMotion) panel.classList.add('scan-reveal--in');
    });

    panel.appendChild(toggle);
    panel.appendChild(drawer);
  });
}

function setupMobileScrollEffects() {
  const isMobile = window.matchMedia && window.matchMedia('(max-width: 768px)').matches;
  if (!isMobile) return;

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  const body = document.body;
  body.classList.add('mobile-scrollfx');

  let rafId = 0;
  let scrollEndTimer = 0;

  function apply() {
    rafId = 0;
    const y = window.scrollY || window.pageYOffset || 0;
    const bgShift = `${Math.round(y * 0.12)}px`;
    const scanShift = `${Math.round(y * 0.06)}px`;
    body.style.setProperty('--bg-shift-y', bgShift);
    body.style.setProperty('--scanline-shift-y', scanShift);
  }

  function onScroll() {
    body.classList.add('is-scrolling');
    if (scrollEndTimer) window.clearTimeout(scrollEndTimer);
    scrollEndTimer = window.setTimeout(() => body.classList.remove('is-scrolling'), 120);

    if (rafId) return;
    rafId = window.requestAnimationFrame(apply);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  apply();
}

function setupPageIntroScroll() {
  if (!document.body || document.body.dataset.intro !== '1') return;

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  const body = document.body;
  const startY = window.scrollY || window.pageYOffset || 0;

  const revealDistance = 220;
  const minRevealForClicks = 0.85;

  function clamp01(value) {
    return Math.max(0, Math.min(1, value));
  }

  function applyForScrollY(y) {
    const reveal = clamp01(y / revealDistance);

    const headerShift = Math.round((1 - reveal) * 18);
    body.style.setProperty('--home-intro-shift-y', `${headerShift}px`);
    body.style.setProperty('--home-reveal', String(reveal));

    const fullH = Math.max(320, window.innerHeight - 32);
    const normalH = 160;
    const headerH = Math.round(fullH - (fullH - normalH) * reveal);
    body.style.setProperty('--home-header-h', `${headerH}px`);

    body.classList.toggle('page-reveal-ready', reveal >= minRevealForClicks);

    if (reveal >= 1) {
      body.classList.remove('page-intro');
      body.classList.add('page-intro-done');
      body.classList.remove('page-reveal-ready');
      body.style.removeProperty('--home-intro-shift-y');
      body.style.removeProperty('--home-reveal');
      body.style.removeProperty('--home-header-h');
      return true;
    }

    return false;
  }

  let rafId = 0;
  function onScroll() {
    if (rafId) return;
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      const y = window.scrollY || window.pageYOffset || 0;
      const done = applyForScrollY(y);
      if (done) window.removeEventListener('scroll', onScroll);
    });
  }

  if (startY < revealDistance) {
    body.classList.add('page-intro');
    body.classList.remove('page-intro-done');
    applyForScrollY(startY);
    window.addEventListener('scroll', onScroll, { passive: true });
  } else {
    body.classList.add('page-intro-done');
  }
}

function setupSysMonitor() {
  const latencyEl = document.getElementById('latency');
  if (!latencyEl) return;

  setInterval(() => {
    const lat = Math.floor(Math.random() * (32 - 18) + 18);
    latencyEl.innerText = `[ LATENCY: ${lat}ms ]`;
  }, 2000);
}

function setupLogFeed() {
  const logFeed = document.getElementById('log-feed');
  if (!logFeed) return;

  const msgs = ['[ OK ] Handshake', '[ WARN ] Latency Spike', '[ INFO ] Packet Routed', '[ OK ] Integrity Verified'];

  setInterval(() => {
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.innerText = `${new Date().toLocaleTimeString()} ${msgs[Math.floor(Math.random() * msgs.length)]}`;
    logFeed.prepend(entry);
    if (logFeed.children.length > 5 && logFeed.lastChild) logFeed.lastChild.remove();
  }, 3500);
}

document.addEventListener('DOMContentLoaded', () => {
  const letters = setupMatrixTitle();

  const pageGlitchTargets = Array.from(
    document.querySelectorAll('h2, h3, p, li, .log-entry, .flicker-text, label, button, .spec-label, footer, #sys-monitor div')
  );
  const glitchAnySingleCharacter = createSingleCharGlitch(pageGlitchTargets);

  setupCursorGlow();
  const state = setupControls() || { chaosEnabled: true };

  setupChaosEngine({ letters, glitchAnySingleCharacter, state });
  setupThemeSwitcher();
  setupPingSimulator();
  setupShowcaseViewportControls();
  setupShowcaseAccordion();
  setupShowcaseDemoMode();
  setupScanReveal();
  setupNavCrumbPulse();
  setupCommandBar();
  setupMagneticHover();
  setupTypewriterSubtitles();
  setupSpecDrawers();
  setupMobileScrollEffects();
  setupPageIntroScroll();
  setupSysMonitor();
  setupLogFeed();
  setupContactForm();
});
