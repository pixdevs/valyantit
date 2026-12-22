document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Current Year in Footer
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Top Scroll Progress Rail
  const railFill = document.getElementById('scroll-rail-fill');
  if (railFill) {
    const updateRail = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      railFill.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    };
    window.addEventListener('scroll', updateRail, { passive: true });
    updateRail();
  }

  // 3. Stepped Reveal Observer ([data-reveal] and [data-reveal-group])
  const revealTargets = document.querySelectorAll('[data-reveal], [data-reveal-group]');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -20px 0px' }
    );
    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  // 4. Fluid Telemetry Counters (requestAnimationFrame ease-out)
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length > 0 && !prefersReducedMotion) {
    const duration = 850;
    const startTime = performance.now();

    const animateCounters = (now) => {
      const elapsed = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);

      counters.forEach((el) => {
        const target = Number(el.getAttribute('data-count'));
        const prefix = el.getAttribute('data-prefix') || '';
        const suffix = el.getAttribute('data-suffix') || '';
        const val = Math.round(target * eased);
        const pad = prefix && val < 10 ? prefix : '';
        el.textContent = `${pad}${val}${suffix}`;
      });

      if (elapsed < 1) {
        window.requestAnimationFrame(animateCounters);
      }
    };

    window.requestAnimationFrame(animateCounters);
  }

  // 5. Mobile Navigation Drawer
  const navToggle = document.querySelector('.nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  if (navToggle && mobileMenu) {
    const closeMobileMenu = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      mobileMenu.hidden = true;
    };

    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isExpanded));
      mobileMenu.hidden = isExpanded;
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && !mobileMenu.hidden) {
        closeMobileMenu();
      }
    });
  }

  // 6. Active Section Highlighting in Header Nav
  const navLinks = Array.from(document.querySelectorAll('.main-nav a'));
  const observedSections = navLinks
    .map((link) => {
      const target = document.querySelector(link.getAttribute('href'));
      return target ? { link, target } : null;
    })
    .filter(Boolean);

  if (observedSections.length > 0 && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((l) => l.classList.remove('is-active'));
            const match = observedSections.find((item) => item.target === entry.target);
            if (match) {
              match.link.classList.add('is-active');
            }
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    observedSections.forEach(({ target }) => navObserver.observe(target));
  }

  // 7. Interactive Talent Solutions Command Deck
  const solutionsData = {
    permanent: {
      kicker: 'Permanent Hiring',
      badge: 'Long-Term Growth',
      service: 'Permanent Hiring',
      summary: 'Identify and secure skilled professionals for long-term business growth.'
    },
    contract: {
      kicker: 'Contract Staffing',
      badge: 'Project-Based',
      service: 'Contract Staffing',
      summary: 'Access specialized talent for project-based and short-term assignments.'
    },
    c2h: {
      kicker: 'Contract-to-Hire',
      badge: 'Evaluate Fit',
      service: 'Contract-to-Hire',
      summary: 'Evaluate talent on the job before making a permanent hiring decision.'
    },
    executive: {
      kicker: 'Executive & Leadership Search',
      badge: 'Transformation',
      service: 'Executive & Leadership Search',
      summary: 'Find experienced technology leaders who can drive business transformation.'
    }
  };

  const deckTabs = Array.from(document.querySelectorAll('.deck-tab[data-solution]'));
  const deckSvgs = Array.from(document.querySelectorAll('.deck-svg[data-graphic]'));
  const stageKicker = document.getElementById('stage-kicker');
  const stageBadge = document.getElementById('stage-badge');
  const stageSummary = document.getElementById('stage-summary');
  const stageCta = document.getElementById('stage-cta');
  let activeSolutionIdx = 0;
  let deckTimer = null;

  function activateSolution(key) {
    const data = solutionsData[key];
    if (!data) return;

    deckTabs.forEach((tab, idx) => {
      const match = tab.getAttribute('data-solution') === key;
      tab.classList.toggle('is-active', match);
      tab.setAttribute('aria-selected', String(match));
      if (match) activeSolutionIdx = idx;
    });

    deckSvgs.forEach((svg) => {
      svg.classList.toggle('is-active', svg.getAttribute('data-graphic') === key);
    });

    if (stageKicker) stageKicker.textContent = data.kicker;
    if (stageBadge) stageBadge.textContent = data.badge;
    if (stageSummary) stageSummary.textContent = data.summary;
    if (stageCta) stageCta.setAttribute('data-service', data.service);
  }

  function stopDeckAutoCycle() {
    if (deckTimer) {
      window.clearInterval(deckTimer);
      deckTimer = null;
    }
  }

  deckTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      stopDeckAutoCycle();
      activateSolution(tab.getAttribute('data-solution'));
    });

    tab.addEventListener('keydown', (event) => {
      const nextKeys = ['ArrowDown', 'ArrowRight'];
      const prevKeys = ['ArrowUp', 'ArrowLeft'];
      if (!nextKeys.includes(event.key) && !prevKeys.includes(event.key)) return;
      event.preventDefault();
      stopDeckAutoCycle();
      const offset = nextKeys.includes(event.key) ? 1 : -1;
      const nextIdx = (idx + offset + deckTabs.length) % deckTabs.length;
      const nextTab = deckTabs[nextIdx];
      nextTab.focus();
      activateSolution(nextTab.getAttribute('data-solution'));
    });
  });

  const commandDeck = document.querySelector('.command-deck');
  if (commandDeck && !prefersReducedMotion && deckTabs.length > 1) {
    deckTimer = window.setInterval(() => {
      const nextIdx = (activeSolutionIdx + 1) % deckTabs.length;
      activateSolution(deckTabs[nextIdx].getAttribute('data-solution'));
    }, 5000);

    commandDeck.addEventListener('mouseenter', stopDeckAutoCycle);
    commandDeck.addEventListener('focusin', stopDeckAutoCycle);
  }

  // 8. Interactive Sector Radar Highlighting
  const radarLabel = document.getElementById('radar-active-label');
  const radarNodes = document.querySelectorAll('[data-node]');
  const radarSpokes = document.querySelectorAll('[data-spoke]');
  const industryCards = document.querySelectorAll('.industry-card[data-industry]');

  function highlightSector(sectorName) {
    radarNodes.forEach((node) => {
      node.classList.toggle('is-lit', node.getAttribute('data-node') === sectorName);
    });
    radarSpokes.forEach((spoke) => {
      spoke.classList.toggle('is-lit', spoke.getAttribute('data-spoke') === sectorName);
    });
    if (radarLabel) {
      radarLabel.textContent = sectorName || '07 Sectors';
    }
  }

  industryCards.forEach((card) => {
    const sector = card.getAttribute('data-industry');
    card.addEventListener('mouseenter', () => highlightSector(sector));
    card.addEventListener('focus', () => highlightSector(sector));
    card.addEventListener('mouseleave', () => highlightSector(null));
    card.addEventListener('blur', () => highlightSector(null));
  });

  // 9. Service & Industry CTAs -> Pre-select Contact Form Dropdowns
  function bindPrefill(attribute, selectId) {
    const selectEl = document.getElementById(selectId);
    if (!selectEl) return;

    document.querySelectorAll(`[${attribute}]`).forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const chosen = trigger.getAttribute(attribute);
        if (chosen) {
          selectEl.value = chosen;
        }
      });
    });
  }

  bindPrefill('data-service', 'client-service');
  bindPrefill('data-industry', 'client-industry');

  // 10. Copy Office Address
  const copyBtn = document.getElementById('copy-address-btn');
  const copyFeedback = document.getElementById('copy-feedback');
  const officeAddress = '21TF, Jains Pebble Brook, Phase 2, Okiyampet, Thoraipakkam, Chennai 600097.';

  if (copyBtn && copyFeedback) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(officeAddress);
        copyFeedback.textContent = 'Address copied to clipboard.';
      } catch {
        copyFeedback.textContent = officeAddress;
      }
      window.setTimeout(() => {
        copyFeedback.textContent = '';
      }, 3200);
    });
  }

  // 11. Both forms use the same mail service. Only clear confirmed submissions.
  const endpoint = document.querySelector('meta[name="mail-endpoint"]')?.content;
  for (const form of document.querySelectorAll('.structured-form')) {
    const status = form.querySelector('.form-status');
    const button = form.querySelector('button[type="submit"]');
    const kind = form.id === 'careers-form' ? 'Careers' : 'Inquiry';
    const name = form.elements.namedItem('contactName');
    name.addEventListener('input', () => name.setCustomValidity(''));

    function offerEmail(message) {
      const link = document.createElement('a');
      link.textContent = 'Email Admin@valyantit.com';
      link.style.textDecoration = 'underline';
      link.href = 'mailto:Admin@valyantit.com';
      link.addEventListener('click', () => {
        const lines = Array.from(form.querySelectorAll('label'), label =>
          label.textContent.replace('*', '').trim() + ': ' + label.control.value.trim()
        );
        link.href = 'mailto:Admin@valyantit.com?subject=' + kind +
          '&body=' + encodeURIComponent(lines.join('\r\n'));
      });
      status.replaceChildren(message + ' ', link);
    }

    if (!endpoint) {
      button.textContent = 'Prepare email';
      status.textContent = 'Send your details using your email app.';
    }

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (button.disabled) return;
      if (!name.value.trim()) {
        name.setCustomValidity('Please enter your name.');
        name.reportValidity();
        return;
      }
      if (!endpoint) {
        offerEmail('Open the draft and press Send in your email app.');
        status.querySelector('a').click();
        return;
      }
      const payload = new URLSearchParams(new FormData(form));
      payload.set('kind', kind);
      button.disabled = true;
      status.textContent = 'Sending…';
      try {
        const response = await fetch(endpoint, {
          method: 'POST', body: payload, credentials: 'omit',
          signal: AbortSignal.timeout(25000)
        });
        if (!response.ok || (await response.json()).ok !== true) throw new Error();
        status.textContent = 'Thank you. Your details have been sent.';
        if (new URLSearchParams(new FormData(form)).toString() ===
            payload.toString().split('&kind=')[0]) form.reset();
      } catch {
        offerEmail('We could not confirm delivery. Your details are still here.');
      } finally {
        button.disabled = false;
      }
    });
  }
});
