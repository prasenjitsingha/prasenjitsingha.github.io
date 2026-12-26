/**
 * PRASENJIT SINGHA - SITE BEHAVIOUR
 * Navigation, dashboard, state footprint, filters, dialogs and enquiry form
 */

(function () {
  'use strict';

  // Enquiry delivery. Paste the Web3Forms access key here to have enquiries emailed
  // directly (get one free at https://web3forms.com; the key is safe to publish).
  // While it is empty, visitors send the enquiry themselves by WhatsApp or email.
  const WEB3FORMS_ACCESS_KEY = '';
  const CONTACT_EMAIL = 'prasenjit.singhaniya@gmail.com';
  const CONTACT_WHATSAPP = '917980741727';

  /** Marks one button of a group as the current choice, visually and for assistive tech */
  function selectInGroup(buttons, selected) {
    buttons.forEach(btn => {
      btn.classList.toggle('active', btn === selected);
      btn.setAttribute('aria-pressed', String(btn === selected));
    });
  }

  /** Runs after the page has loaded */
  document.addEventListener('DOMContentLoaded', () => {
    initScrollNav();
    initMobileMenu();
    initDashboard();
    initStateFootprint();
    initDeliverableToggles();
    initProjectFilters();
    initArticleFilters();
    initForms();
    initModals();
  });

  /* ==========================================================================
     1. NAVIGATION: SCROLL STATE & ADVISORY DROPDOWN
     Anchor jumps are native; CSS scroll-padding clears the sticky header, so
     the URL, Back button and keyboard focus all behave as expected.
     ========================================================================== */
  function initScrollNav() {
    const header = document.querySelector('.site-header');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = [...document.querySelectorAll('section[id]')];
    const advisory = new Set(['service-matrix', 'expertise', 'consultancy', 'impact-assessment']);
    let queued = false;

    function update() {
      queued = false;
      header?.classList.toggle('scrolled', window.scrollY > 40);

      const line = (header?.offsetHeight || 0) + 60;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const current = atEnd
        ? sections[sections.length - 1]
        : sections.filter(section => section.getBoundingClientRect().top <= line).pop() || sections[0];
      const id = current?.id === 'teaching' ? 'career' : current?.id;

      navLinks.forEach(link => {
        const isCurrent = link.dataset.navGroup === 'advisory'
          ? advisory.has(id)
          : link.getAttribute('href') === `#${id}`;
        link.classList.toggle('active', isCurrent);
        if (isCurrent) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }

    const requestUpdate = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    update();

    const dropdown = document.querySelector('.nav-item-dropdown');
    const trigger = dropdown?.querySelector('.nav-dropdown-trigger');
    if (!dropdown || !trigger) return;
    const setOpen = (open) => {
      dropdown.classList.toggle('is-open', open);
      trigger.setAttribute('aria-expanded', String(open));
    };
    dropdown.addEventListener('pointerenter', () => setOpen(true));
    dropdown.addEventListener('pointerleave', () => setOpen(false));
    dropdown.addEventListener('focusin', () => setOpen(true));
    dropdown.addEventListener('focusout', (e) => {
      if (!dropdown.contains(e.relatedTarget)) setOpen(false);
    });
    dropdown.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setOpen(false);
    });
    dropdown.querySelectorAll('.nav-dropdown-menu a').forEach(link => {
      link.addEventListener('click', () => setOpen(false));
    });
  }

  /* ==========================================================================
     2. MOBILE MENU
     ========================================================================== */
  function initMobileMenu() {
    const toggleBtn = document.getElementById('mobileNavToggle');
    const menu = document.querySelector('.nav-menu-wrapper');
    if (!toggleBtn || !menu) return;

    const setOpen = (open) => {
      menu.classList.toggle('mobile-open', open);
      document.body.classList.toggle('menu-locked', open);
      toggleBtn.setAttribute('aria-expanded', String(open));
      toggleBtn.querySelector('i').className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    };
    const isOpen = () => menu.classList.contains('mobile-open');

    toggleBtn.addEventListener('click', () => setOpen(!isOpen()));

    // Any navigation closes the menu, including the logo and contact buttons
    document.querySelector('.site-header').addEventListener('click', (e) => {
      if (isOpen() && e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('click', (e) => {
      if (isOpen() && !e.target.closest('.site-header')) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) {
        setOpen(false);
        toggleBtn.focus();
      }
    });

    // Rotating or resizing to the desktop layout must not leave scrolling locked
    window.matchMedia('(min-width: 1081px)').addEventListener('change', (e) => {
      if (e.matches) setOpen(false);
    });
  }

  /* ==========================================================================
     3. INTERACTIVE 9-STATE GEOGRAPHIC COVERAGE MAP
     ========================================================================== */
  function initStateFootprint() {
    const stateButtons = document.querySelectorAll('.state-map-btn');
    const stateCard = document.getElementById('stateDetailsCard');
    if (!stateButtons.length || !stateCard) return;

    const statesData = window.PROFILE_DATA?.geographicCoverage || [];

    function renderStateDetails(stateName) {
      const data = statesData.find(s => s.state.toLowerCase() === stateName.toLowerCase());
      if (!data) return;

      const count = (value) => typeof value === 'number'
        ? `<div class="state-metric-value">${value}</div>`
        : '<div class="state-metric-value is-pending">Being verified</div>';

      stateCard.innerHTML = `
        <div>
          <h4 class="state-name-heading">${escapeHtml(data.state)}</h4>
          <p class="state-reach-tag"><strong>${escapeHtml(data.beneficiaries)}</strong> lives reached</p>
        </div>
        <div class="state-metrics-grid">
          <div>
            ${count(data.districtCount)}
            <span class="state-metric-label">Operational districts</span>
          </div>
          <div>
            ${count(data.corporateCount)}
            <span class="state-metric-label">Corporate and donor entities</span>
          </div>
        </div>
        <a href="#contact" class="btn btn-outline">Connect on ${escapeHtml(data.state)} programmes</a>
      `;
    }

    // Show each state's reach on its selector button
    stateButtons.forEach(btn => {
      const data = statesData.find(s => s.state === btn.getAttribute('data-state'));
      if (!data) return;
      const meta = document.createElement('span');
      meta.className = 'state-btn-meta';
      meta.textContent = `${data.beneficiaries} lives`;
      btn.appendChild(meta);
    });

    stateButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        selectInGroup(stateButtons, btn);
        const stateName = btn.getAttribute('data-state');
        if (stateName) renderStateDetails(stateName);
      });
    });

    const initial = [...stateButtons].find(btn => btn.classList.contains('active')) || stateButtons[0];
    selectInGroup(stateButtons, initial);
    renderStateDetails(initial.getAttribute('data-state'));
  }

  /* ==========================================================================
     4. DELIVERABLE ACCORDIONS (SMALL SCREENS; CSS KEEPS THEM OPEN ON DESKTOP)
     ========================================================================== */
  function initDeliverableToggles() {
    document.querySelectorAll('.exec-deliverable-card').forEach((card, index) => {
      const bullets = card.querySelector('.deliverable-bullets');
      if (!bullets) return;
      bullets.id = `deliverable-details-${index + 1}`;

      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'deliverable-toggle';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-controls', bullets.id);
      toggle.innerHTML = '<span>Show details</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i>';
      toggle.addEventListener('click', () => {
        const isOpen = card.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.querySelector('span').textContent = isOpen ? 'Hide details' : 'Show details';
      });

      card.classList.add('is-collapsible');
      card.insertBefore(toggle, bullets);
    });
  }

  /* ==========================================================================
     5. PROJECT PORTFOLIO FILTERS & MODAL POPUPS
     ========================================================================== */
  function initProjectFilters() {
    const filterTabs = document.querySelectorAll('.portfolio-filter-tab');
    const projectCards = document.querySelectorAll('.project-item-card');
    const projectsGrid = document.querySelector('.projects-grid');
    const projects = window.PROFILE_DATA?.projects || [];

    // Extra detail shown only while a card is in its wide layout
    projectCards.forEach(card => {
      const id = card.querySelector('[data-project-id]')?.getAttribute('data-project-id');
      const project = projects.find(p => p.id === id);
      if (!project) return;
      const detail = document.createElement('div');
      detail.className = 'project-card-detail';
      detail.innerHTML = `
        <div><h4>Leadership responsibilities</h4><p>${escapeHtml(project.responsibilities)}</p></div>
        <div><h4>Verified outcomes</h4><p>${escapeHtml(project.outcomes)}</p></div>
      `;
      card.appendChild(detail);
    });

    // Unfiltered: the first card leads at double width, completing the grid.
    // Filtered: the one or two matches go full width instead of leaving columns empty.
    function layoutProjectCards(filter) {
      const isFiltered = filter !== 'all';
      projectsGrid?.classList.toggle('is-filtered', isFiltered);
      projectCards.forEach((card, index) => {
        const hasDetail = Boolean(card.querySelector('.project-card-detail'));
        card.classList.toggle('is-wide', hasDetail && (isFiltered || index === 0));
      });
    }
    layoutProjectCards('all');
    selectInGroup(filterTabs, filterTabs[0]);

    // Small screens open with four projects; this reveals the rest
    if (projectsGrid) {
      const showAll = document.createElement('button');
      showAll.type = 'button';
      showAll.className = 'btn btn-outline show-all-projects';
      showAll.textContent = `Show all ${projectCards.length} projects`;
      showAll.addEventListener('click', () => {
        projectsGrid.classList.add('is-expanded');
        projectCards[4]?.querySelector('button')?.focus({ preventScroll: true });
      });
      projectsGrid.after(showAll);
    }

    filterTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        selectInGroup(filterTabs, tab);

        const selectedFilter = tab.getAttribute('data-filter');

        projectCards.forEach(card => {
          const cardCategory = card.getAttribute('data-category');
          card.style.display = selectedFilter === 'all' || cardCategory === selectedFilter ? '' : 'none';
        });
        layoutProjectCards(selectedFilter);
      });
    });

    // Case Study Detail Modal Triggers
    document.querySelectorAll('.view-project-modal-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const projectId = btn.getAttribute('data-project-id');
        openProjectModal(projectId);
      });
    });
  }

  function openProjectModal(projectId) {
    const projects = window.PROFILE_DATA?.projects || [];
    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    const modalBody = document.getElementById('projectModalBody');
    if (!modalBody) return;

    const block = (title, text, extra = '') => `
        <div class="modal-section-block ${extra}">
          <h3>${title}</h3>
          <p>${escapeHtml(text)}</p>
        </div>`;

    modalBody.innerHTML = `
      <div class="project-modal-header">
        <span class="project-badge">${escapeHtml(project.sector)}</span>
        <h2 class="modal-project-title">${escapeHtml(project.title)}</h2>
        <p class="modal-project-meta">
          <span>${escapeHtml(project.location)}</span>
          <span>${escapeHtml(project.partners)}</span>
        </p>
      </div>

      <div class="project-modal-content">
        ${block('Project objectives', project.objective)}
        ${block('Leadership responsibilities', project.responsibilities)}
        ${block('Implementation strategy', project.strategy)}
        ${block('Key stakeholders and convergence', project.stakeholders)}
        ${block('Verified outcomes and impact', project.outcomes, 'highlight-block')}
      </div>

      <div class="modal-footer-actions">
        <a href="#contact" class="btn btn-primary" data-close-modal>Discuss a similar programme</a>
      </div>
    `;

    openModal('projectModal');
  }

  /* ==========================================================================
     6. KNOWLEDGE CENTRE & ARTICLE READER
     ========================================================================== */
  function initArticleFilters() {
    const filterPills = document.querySelectorAll('.article-cat-pill');
    const articleCards = document.querySelectorAll('.article-card');

    filterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        selectInGroup(filterPills, pill);

        const filter = pill.getAttribute('data-cat');
        articleCards.forEach(card => {
          const cat = card.getAttribute('data-cat');
          card.style.display = filter === 'all' || cat === filter ? '' : 'none';
        });
        document.querySelector('.articles-grid')?.classList.toggle('is-filtered', filter !== 'all');
      });
    });

    selectInGroup(filterPills, filterPills[0]);

    // Read Full Article Triggers
    document.querySelectorAll('.read-article-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const articleId = btn.getAttribute('data-article-id');
        openArticleModal(articleId);
      });
    });
  }

  function openArticleModal(articleId) {
    const articles = window.PROFILE_DATA?.knowledgeCentre?.articles || [];
    const article = articles.find(a => a.id === articleId);
    if (!article) return;

    const modalBody = document.getElementById('articleModalBody');
    if (!modalBody) return;

    const published = new Date(`${article.date}T00:00:00`)
      .toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

    modalBody.innerHTML = `
      <div class="article-modal-header">
        <span class="category-pill">${escapeHtml(article.category)}</span>
        <h2 class="modal-article-title">${escapeHtml(article.title)}</h2>
        <div class="modal-article-meta">
          <span>By Prasenjit Singha</span>
          <span>${published}</span>
          <span>${escapeHtml(article.readTime)}</span>
        </div>
      </div>

      <div class="article-modal-text">
        ${formatMarkdownToHtml(article.fullContent)}
      </div>

      <div class="article-modal-footer">
        <p class="article-citation">Citation: Singha, P. (${article.date.slice(0, 4)}). "${escapeHtml(article.title)}". Development Knowledge &amp; Social Impact Insights.</p>
        <button type="button" class="btn btn-outline" data-print>
          <i class="fa-solid fa-print" aria-hidden="true"></i> Print
        </button>
      </div>
    `;
    modalBody.querySelector('[data-print]').addEventListener('click', () => window.print());

    openModal('articleModal');
  }

  /* ==========================================================================
     7. FORMS HANDLER (TECHNICAL CONSULTANCY MODAL)
     ========================================================================== */
  function initForms() {
    const form = document.getElementById('technicalConsultancyForm');
    const handoff = document.getElementById('enquiryHandoff');
    if (!form || !handoff) return;

    const submitBtn = form.querySelector('[type="submit"]');
    const submitLabel = document.getElementById('enquirySubmitLabel');
    const idleLabel = WEB3FORMS_ACCESS_KEY ? 'Submit Request' : 'Continue';
    submitLabel.textContent = idleLabel;

    const showForm = () => {
      handoff.hidden = true;
      form.hidden = false;
    };

    // Hands the enquiry to the visitor's own WhatsApp or email app
    const showHandoff = (enquiry, title, text) => {
      const body = [
        `Service: ${enquiry.service}`,
        `Name: ${enquiry.name}`,
        `Organisation: ${enquiry.organisation}`,
        `Email: ${enquiry.email}`,
        `Phone: ${enquiry.phone}`,
        '',
        enquiry.details
      ].join('\n');
      const subject = `Consultancy enquiry: ${enquiry.service}`;

      document.getElementById('enquiryHandoffTitle').textContent = title;
      document.getElementById('enquiryHandoffText').textContent = text;
      document.getElementById('enquiryWhatsApp').href =
        `https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(`${subject}\n\n${body}`)}`;
      document.getElementById('enquiryEmail').href =
        `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;

      form.hidden = true;
      handoff.hidden = false;
      handoff.focus();
    };

    document.getElementById('enquiryEdit').addEventListener('click', showForm);
    document.querySelectorAll('.technical-consultancy-trigger').forEach(btn => btn.addEventListener('click', showForm));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = new FormData(form);
      if (data.get('_gotcha')) return; // Honeypot: only bots fill this in

      const field = (key) => String(data.get(key) || '').trim();
      const enquiry = {
        service: field('service_required'),
        name: field('name'),
        organisation: field('organisation'),
        email: field('email'),
        phone: field('phone'),
        details: field('details')
      };

      if (!WEB3FORMS_ACCESS_KEY) {
        showHandoff(enquiry, 'One more step: send your enquiry',
          'Your details are ready. Choose WhatsApp or email, then press send in that app. Nothing has been sent yet.');
        return;
      }

      submitBtn.disabled = true;
      submitLabel.textContent = 'Sending…';
      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            subject: `Consultancy enquiry: ${enquiry.service}`,
            from_name: 'Prasenjit Singha website',
            ...enquiry
          })
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || 'Enquiry was not accepted');

        form.reset();
        closeModal('technicalConsultancyModal');
        showToast('Thank you. Your enquiry has been sent to Prasenjit Singha.', 'success');
      } catch (err) {
        console.error('Enquiry delivery failed:', err);
        showHandoff(enquiry, 'Your enquiry could not be sent',
          'Your details are still here. Please send them by WhatsApp or email instead.');
      } finally {
        submitBtn.disabled = false;
        submitLabel.textContent = idleLabel;
      }
    });
  }

  /* ==========================================================================
     8. DIALOGS
     ========================================================================== */
  let dialogOpener = null;

  function initModals() {
    document.querySelectorAll('.modal-overlay').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('.modal-close-btn, [data-close-modal]')) {
          closeModal(modal.id);
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      const modal = document.querySelector('.modal-overlay.active');
      if (!modal) return;
      if (e.key === 'Escape') {
        closeModal(modal.id);
      } else if (e.key === 'Tab') {
        keepFocusInside(modal, e);
      }
    });

    document.querySelectorAll('.technical-consultancy-trigger').forEach(btn => {
      btn.addEventListener('click', () => {
        const service = btn.getAttribute('data-service') || 'Project Design & Technical Writing';
        document.querySelector('#technicalConsultancyForm [name="service_required"]').value = service;
        document.getElementById('enquiryServiceName').textContent = service;
        openModal('technicalConsultancyModal');
      });
    });
  }

  function keepFocusInside(modal, event) {
    const focusable = [...modal.querySelectorAll('a[href], button, input, textarea')]
      .filter(el => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !focusable.includes(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !modal.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    dialogOpener = document.activeElement;
    modal.classList.add('active');
    document.body.classList.add('modal-locked');
    modal.querySelector('.modal-body-content').scrollTop = 0;
    modal.querySelector('.modal-container').focus();
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal?.classList.contains('active')) return;
    modal.classList.remove('active');
    if (!document.querySelector('.pb-fullscreen-mode')) document.body.classList.remove('modal-locked');
    dialogOpener?.focus({ preventScroll: true });
    dialogOpener = null;
  }

  /* ==========================================================================
     9. UTILITIES: TOAST NOTIFICATIONS & MARKDOWN PARSER
     ========================================================================== */
  function showToast(message, type = 'info') {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let icon = 'fa-circle-info';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'warning') icon = 'fa-triangle-exclamation';
    if (type === 'error') icon = 'fa-circle-xmark';

    toast.innerHTML = `
      <i class="fa-solid ${icon}" aria-hidden="true"></i>
      <div class="toast-message">${escapeHtml(message)}</div>
      <button type="button" class="toast-close-btn" aria-label="Dismiss message">&times;</button>
    `;

    container.appendChild(toast);

    toast.querySelector('.toast-close-btn').addEventListener('click', () => {
      toast.remove();
    });

    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 400);
    }, 4500);
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatInlineMarkdown(text) {
    return escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');
  }

  function formatMarkdownToHtml(mdText) {
    if (!mdText) return '';
    const html = [];
    let list = ''; // 'ul', 'ol' or none

    const setList = (type) => {
      if (type === list) return;
      if (list) html.push(`</${list}>`);
      if (type) html.push(`<${type}>`);
      list = type;
    };

    for (const rawLine of String(mdText).split(/\r?\n/)) {
      const line = rawLine.trim();
      const heading = line.match(/^#{1,3} (.+)/);
      const bullet = line.match(/^- (.+)/);
      const numbered = line.match(/^\d+\. (.+)/);

      if (bullet || numbered) {
        setList(bullet ? 'ul' : 'ol');
        html.push(`<li>${formatInlineMarkdown((bullet || numbered)[1])}</li>`);
        continue;
      }
      setList('');
      if (heading) html.push(`<h3>${formatInlineMarkdown(heading[1])}</h3>`);
      else if (line) html.push(`<p>${formatInlineMarkdown(line)}</p>`);
    }
    setList('');
    return html.join('\n');
  }

  /* ==========================================================================
     10. DASHBOARD
     ========================================================================== */
  function initDashboard() {
    const frame = document.getElementById('powerbiDashboardFrame');
    if (!frame) return;

    const chips = frame.querySelectorAll('.pb-chip');
    const viewTabs = [...frame.querySelectorAll('.pb-view-tab')];
    const fullscreenBtn = document.getElementById('pbFullscreenBtn');
    const views = {
      kpi: document.getElementById('pbKpiGrid'),
      charts: document.getElementById('pbChartsView'),
      matrix: document.getElementById('pbMatrixView')
    };

    // 1. The discipline filter scopes every visual. A visual with no entry for the
    //    chosen discipline stays as it is rather than fading out completely.
    const visuals = ['.pb-card-visual', '.donut-seg', '.pb-legend-item', '.pb-bar-row', '.pb-data-table tbody tr']
      .map(selector => [...frame.querySelectorAll(selector)]);

    function applyFilter(sector) {
      visuals.forEach(items => {
        const matches = (el) => sector === 'all' || el.dataset.sector.split(' ').includes(sector);
        const hasMatch = items.some(matches);
        items.forEach(el => el.classList.toggle('is-dimmed', hasMatch && !matches(el)));
      });
    }

    chips.forEach(chip => chip.addEventListener('click', () => {
      selectInGroup(chips, chip);
      applyFilter(chip.dataset.sector);
    }));
    selectInGroup(chips, chips[0]);

    // 2. View tabs jump to a view and follow the reader's scroll position
    const markView = (name) => viewTabs.forEach(tab => {
      const isCurrent = tab.dataset.view === name;
      tab.classList.toggle('active', isCurrent);
      if (isCurrent) tab.setAttribute('aria-current', 'true');
      else tab.removeAttribute('aria-current');
    });
    let jumpingUntil = 0;
    viewTabs.forEach(tab => tab.addEventListener('click', () => {
      jumpingUntil = Date.now() + 1000;
      markView(tab.dataset.view);
      views[tab.dataset.view]?.scrollIntoView({ block: 'start' });
    }));
    const followScroll = () => {
      if (Date.now() < jumpingUntil) return;
      const line = window.innerHeight * 0.4;
      const passed = Object.keys(views).filter(name => views[name].getBoundingClientRect().top <= line);
      markView(passed.pop() || 'kpi');
    };
    window.addEventListener('scroll', followScroll, { passive: true });
    frame.addEventListener('scroll', followScroll, { passive: true });

    // 3. Pointing at a segment or its legend row reads the value in the centre
    const centreValue = frame.querySelector('.center-val');
    const centreLabel = frame.querySelector('.center-lbl');
    const resting = [centreValue.textContent, centreLabel.textContent];
    const allocation = frame.querySelectorAll('.pb-allocation-chart [data-seg]');
    const currentFilter = () => frame.querySelector('.pb-chip.active').dataset.sector;
    allocation.forEach(el => {
      el.addEventListener('pointerenter', () => {
        const row = frame.querySelector(`.pb-legend-item[data-seg="${el.dataset.seg}"]`);
        centreValue.textContent = row.querySelector('.legend-value').textContent;
        centreLabel.textContent = row.querySelector('.legend-name').textContent;
        allocation.forEach(other => other.classList.toggle('is-dimmed', other.dataset.seg !== el.dataset.seg));
      });
      el.addEventListener('pointerleave', () => {
        [centreValue.textContent, centreLabel.textContent] = resting;
        applyFilter(currentFilter());
      });
    });

    // 4. Reset
    document.getElementById('pbResetFiltersBtn')?.addEventListener('click', () => {
      selectInGroup(chips, chips[0]);
      applyFilter('all');
      showToast('Dashboard filters reset.', 'info');
    });

    // 5. Export
    document.getElementById('pbExportCsvBtn')?.addEventListener('click', exportExecutiveCsv);

    function exportExecutiveCsv() {
      const csvHeader = "Metric_ID,Key_Performance_Indicator,Empirical_Value,Statutory_Scope,Sector_Domain,Verification_Status\n";
      const csvRows = [
        "KPI-01,Total CSR Budget Utilisation Oversight,₹50 Cr+,MCA Sec 135 Compliant across 9 Indian States,CSR & BFSI Governance,100% Audited & Reconciled",
        "KPI-02,Direct CSR Budget & Resource Mobilisation,₹20 Cr+,Corporate Foundations & BFSI Institutional Donors,Resource Mobilisation,100% Fund Deployed",
        "KPI-03,Agency Impact Assessments Completed,₹20 Cr+,Mandatory MCA Rule 8(3) Third-Party SIA & SROI,Impact Assessment & Research,Successfully Executed",
        "KPI-04,High-Impact Technical Project Proposals & DPRs,15+ Proposals,Detailed Project Reports / Theory of Change / LFAs,Technical Project Architecture,100% Donor Approval Track",
        "KPI-05,Renowned FPO Strategic Advisor & Volunteering,Renowned FPO + 5 Orgs,Board Governance / Post-Harvest Value Chains / Volunteering,Rural Livelihoods & Agro,Active Governance",
        "KPI-06,Government Flagship Project Coordinations,5+ Projects,Convergence: WCD 1098 / NHM / ADMIP World Bank / JJM,Government Convergence,State & Central Executed",
        "KPI-07,Corporate & Foundation Leaders Network,500+ Connections,Direct Access to Corporate CSR Heads & ESG Directors,Corporate Networking,Verified Industry Network",
        "KPI-08,Verified LinkedIn Professional Reach,7.5k+ Followers,Senior CSR Leaders / Researchers / Development Peers,Professional Reach,Verified LinkedIn Network"
      ];

      // The byte-order mark makes Excel read the rupee sign correctly
      const file = new Blob(['\uFEFF' + csvHeader + csvRows.join('\n')], { type: 'text/csv;charset=utf-8' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(file);
      link.download = 'Prasenjit_Singha_Executive_Governance_KPIs.csv';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);

      showToast('Dashboard data downloaded as a CSV file.', 'success');
    }

    // 6. Fullscreen
    function setFullscreen(on) {
      frame.classList.toggle('pb-fullscreen-mode', on);
      document.body.classList.toggle('modal-locked', on);
      fullscreenBtn.setAttribute('aria-pressed', String(on));
      fullscreenBtn.querySelector('i').className = `fa-solid ${on ? 'fa-compress' : 'fa-expand'}`;
      fullscreenBtn.querySelector('span').textContent = on ? 'Exit fullscreen' : 'Fullscreen';
      if (on) frame.scrollTop = 0;
      else frame.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    const isFullscreen = () => frame.classList.contains('pb-fullscreen-mode');

    fullscreenBtn?.addEventListener('click', () => setFullscreen(!isFullscreen()));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isFullscreen()) setFullscreen(false);
    });
    // Links inside the dashboard lead to sections hidden behind it
    frame.addEventListener('click', (e) => {
      if (isFullscreen() && e.target.closest('a[href^="#"]')) setFullscreen(false);
    });
  }

})();
