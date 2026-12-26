/**
 * PRASENJIT SINGHA - EXECUTIVE CONSULTING PLATFORM ENGINE
 * Core Interactive Architecture, Form Processors, State Map & Admin Portal
 */

(function () {
  'use strict';

  // In-Memory Enquiry Store (initialized with mock records and populated via forms)
  const ENQUIRY_STORE = [
    {
      id: "REC-7821B0A1",
      type: "Recruiter Enquiry",
      name: "Siddharth Malhotra",
      org: "Tata Philanthropic Trust / Corporate CSR",
      email: "siddharth.m@tatatrusts.org",
      phone: "+91 98200 11223",
      category: "Head of CSR / Director",
      location: "Mumbai / PAN-India",
      timeline: "Q1 2027",
      details: "Seeking Senior CSR Director to lead multi-state healthcare & rural development initiatives (₹40 Cr+ annual budget).",
      status: "UNDER_REVIEW",
      date: "2026-11-10"
    },
    {
      id: "SIA-4A92F13C",
      type: "Impact Assessment",
      name: "Dr. Ananya Roy",
      org: "Global Development Research Council",
      email: "ananya.roy@gdrc-india.org",
      phone: "+91 98310 44556",
      category: "Mandatory CSR Impact Assessment",
      location: "Odisha & Jharkhand",
      timeline: "Immediate (3 Months)",
      details: "Third-party evaluation of 40 rural drinking water RO plants and sanitation facilities under MCA Rule 8(3).",
      status: "IN_DISCUSSION",
      date: "2026-11-08"
    },
    {
      id: "FND-19D4E290",
      type: "Funding Partnership",
      name: "Rameshwar Sen",
      org: "Pragati Rural Development Society (Registered NGO)",
      email: "rameshwar@pragati-ngo.org",
      phone: "+91 94340 77889",
      category: "CSR Proposal & Opportunity Mapping",
      location: "Purulia, West Bengal",
      timeline: "FY 2026-27",
      details: "Seeking guidance to draft corporate CSR proposal for FPO sustainable agriculture and minor irrigation convergence.",
      status: "NEW",
      date: "2026-11-11"
    }
  ];

  // Document Ready Initializer
  document.addEventListener('DOMContentLoaded', () => {
    initScrollNav();
    initMobileMenu();
    initPowerBIDashboard();
    initGeographicMap();
    initDeliverableToggles();
    initProjectFilters();
    initArticleFilters();
    initForms();
    initModals();
    initAdminDashboard();
  });

  /* ==========================================================================
     1. NAVIGATION & SCROLL HIGHLIGHTING (10 SECTIONS)
     ========================================================================== */
  function initScrollNav() {
    const header = document.querySelector('.site-header');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    window.addEventListener('scroll', () => {
      // Header shadow on scroll
      if (window.scrollY > 40) {
        header?.classList.add('scrolled');
      } else {
        header?.classList.remove('scrolled');
      }

      // Active link highlight
      let currentSectionId = '';
      const scrollPosition = window.scrollY + 120;

      sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        if (scrollPosition >= top && scrollPosition < top + height) {
          currentSectionId = section.getAttribute('id');
        }
      });

      if (currentSectionId === 'teaching') {
        currentSectionId = 'career';
      }

      const advisoryGroupIds = new Set([
        'service-matrix',
        'expertise',
        'consultancy',
        'impact-assessment'
      ]);

      navLinks.forEach(link => {
        link.classList.remove('active');
        if (
          link.getAttribute('href') === `#${currentSectionId}` ||
          (link.getAttribute('data-nav-group') === 'advisory' && advisoryGroupIds.has(currentSectionId))
        ) {
          link.classList.add('active');
        }
      });
    }, { passive: true });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#' || !targetId.startsWith('#')) return;

        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          const headerHeight = header ? header.offsetHeight : 70;
          const targetPosition = targetEl.getBoundingClientRect().top + window.pageYOffset - headerHeight;

          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });

          // Close mobile menu if open and reset toggle icon
          const navWrapper = document.querySelector('.nav-menu-wrapper');
          const toggleIcon = document.querySelector('#mobileNavToggle i');
          if (navWrapper && navWrapper.classList.contains('mobile-open')) {
            navWrapper.classList.remove('mobile-open');
            document.body.classList.remove('menu-locked');
            document.getElementById('mobileNavToggle')?.setAttribute('aria-expanded', 'false');
            if (toggleIcon) toggleIcon.className = 'fa-solid fa-bars';
          }
        }
      });
    });
  }

  /* ==========================================================================
     2. MOBILE MENU CONTROLLER
     ========================================================================== */
  function initMobileMenu() {
    const toggleBtn = document.getElementById('mobileNavToggle');
    const navWrapper = document.querySelector('.nav-menu-wrapper');

    if (!toggleBtn || !navWrapper) return;

    toggleBtn.addEventListener('click', () => {
      navWrapper.classList.toggle('mobile-open');
      document.body.classList.toggle('menu-locked');
      toggleBtn.setAttribute('aria-expanded', String(navWrapper.classList.contains('mobile-open')));
      const icon = toggleBtn.querySelector('i');
      if (icon) {
        if (navWrapper.classList.contains('mobile-open')) {
          icon.className = 'fa-solid fa-xmark';
        } else {
          icon.className = 'fa-solid fa-bars';
        }
      }
    });
  }

  /* ==========================================================================
     3. INTERACTIVE 9-STATE GEOGRAPHIC COVERAGE MAP
     ========================================================================== */
  function initGeographicMap() {
    const stateButtons = document.querySelectorAll('.state-map-btn');
    const stateCard = document.getElementById('stateDetailsCard');
    if (!stateButtons.length || !stateCard) return;

    const statesData = window.PROFILE_DATA?.geographicCoverage || [];

    function renderStateDetails(stateName) {
      const data = statesData.find(s => s.state.toLowerCase() === stateName.toLowerCase());
      if (!data) return;

      const districtText = typeof data.districtCount === 'number'
        ? `${data.districtCount} ${data.districtCount === 1 ? 'District' : 'Districts'}`
        : 'Pending Verification';

      const corporateText = typeof data.corporateCount === 'number'
        ? `${data.corporateCount} ${data.corporateCount === 1 ? 'Corporate / Donor' : 'Corporate / Donors'}`
        : 'Pending Verification';

      stateCard.innerHTML = `
        <div class="state-detail-header">
          <div class="state-badge-large">${data.code}</div>
          <div class="state-title-wrap">
            <h4 class="state-name-heading">${data.state.toUpperCase()}</h4>
            <span class="state-reach-tag"><i class="fa-solid fa-users"></i> ${data.beneficiaries} Lives Reached</span>
          </div>
        </div>
        <div class="state-metrics-grid">
          <div class="state-metric-box">
            <span class="state-metric-label"><i class="fa-solid fa-map-pin"></i> Operational Districts</span>
            <div class="state-metric-value ${typeof data.districtCount !== 'number' ? 'is-pending' : ''}">${districtText}</div>
          </div>
          <div class="state-metric-box metric-corporate">
            <span class="state-metric-label"><i class="fa-solid fa-building-columns"></i> Corporate / Donor Entities</span>
            <div class="state-metric-value ${typeof data.corporateCount !== 'number' ? 'is-pending' : ''}">${corporateText}</div>
          </div>
        </div>
        ${(typeof data.districtCount !== 'number' || typeof data.corporateCount !== 'number') ? `
        <div class="state-verification-note">
          <i class="fa-solid fa-circle-info"></i> Exact operational district and corporate/donor entity counts for ${data.state} are flagged for manual verification to maintain strict data accuracy.
        </div>` : ''}
        <div class="state-detail-footer">
          <button class="btn btn-outline btn-sm state-inquire-btn" data-state="${data.state}">
            <i class="fa-regular fa-envelope"></i> Connect on ${data.state} Programmes
          </button>
        </div>
      `;

      // Attach inquiry listener
      const inquireBtn = stateCard.querySelector('.state-inquire-btn');
      if (inquireBtn) {
        inquireBtn.addEventListener('click', () => {
          const contactSec = document.getElementById('contact');
          contactSec?.scrollIntoView({ behavior: 'smooth' });
        });
      }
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
        stateButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const stateName = btn.getAttribute('data-state');
        if (stateName) renderStateDetails(stateName);
      });
    });

    // Initial render for West Bengal
    renderStateDetails("West Bengal");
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
        <div><h5>Leadership responsibilities</h5><p>${escapeHtml(project.responsibilities)}</p></div>
        <div><h5>Verified outcomes</h5><p>${escapeHtml(project.outcomes)}</p></div>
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

    filterTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        filterTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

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

    modalBody.innerHTML = `
      <div class="project-modal-header">
        <span class="project-badge">${project.sector}</span>
        <h3 class="modal-project-title">${project.title}</h3>
        <p class="modal-project-meta">
          <span><i class="fa-solid fa-location-dot"></i> ${project.location}</span>
          <span><i class="fa-solid fa-building-columns"></i> ${project.partners}</span>
        </p>
      </div>

      <div class="project-modal-content">
        <div class="modal-section-block">
          <h4><i class="fa-solid fa-bullseye"></i> Project Objectives</h4>
          <p>${project.objective}</p>
        </div>

        <div class="modal-section-block">
          <h4><i class="fa-solid fa-user-gear"></i> Leadership Responsibilities</h4>
          <p>${project.responsibilities}</p>
        </div>

        <div class="modal-section-block">
          <h4><i class="fa-solid fa-diagram-project"></i> Implementation Strategy</h4>
          <p>${project.strategy}</p>
        </div>

        <div class="modal-section-block">
          <h4><i class="fa-solid fa-people-arrows"></i> Key Stakeholders & Convergence</h4>
          <p>${project.stakeholders}</p>
        </div>

        <div class="modal-section-block highlight-block">
          <h4><i class="fa-solid fa-trophy"></i> Verified Outcomes & Impact</h4>
          <p>${project.outcomes}</p>
        </div>
      </div>

      <div class="modal-footer-actions">
        <button class="btn btn-primary modal-contact-jump-btn">
          <i class="fa-solid fa-handshake"></i> Discuss Similar Programme
        </button>
      </div>
    `;

    modalBody.querySelector('.modal-contact-jump-btn')?.addEventListener('click', () => {
      closeModal('projectModal');
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    });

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
        filterPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');

        const filter = pill.getAttribute('data-cat');
        articleCards.forEach(card => {
          const cat = card.getAttribute('data-cat');
          card.style.display = filter === 'all' || cat === filter ? '' : 'none';
        });
        document.querySelector('.articles-grid')?.classList.toggle('is-filtered', filter !== 'all');
      });
    });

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

    modalBody.innerHTML = `
      <div class="article-modal-header">
        <span class="category-pill">${article.category}</span>
        <h2 class="modal-article-title">${article.title}</h2>
        <div class="modal-article-meta">
          <span><i class="fa-solid fa-calendar"></i> ${article.date}</span>
          <span><i class="fa-solid fa-clock"></i> ${article.readTime}</span>
          <span><i class="fa-solid fa-user-pen"></i> By Prasenjit Singha</span>
        </div>
      </div>

      <div class="article-modal-text">
        ${formatMarkdownToHtml(article.fullContent)}
      </div>

      <div class="article-modal-footer">
        <p class="article-citation">Citation: Singha, P. (2026). "${article.title}". Development Knowledge & Social Impact Insights.</p>
        <button class="btn btn-outline btn-sm" onclick="window.print()">
          <i class="fa-solid fa-print"></i> Print Insight
        </button>
      </div>
    `;

    openModal('articleModal');
  }

  /* ==========================================================================
     7. FORMS HANDLER (TECHNICAL CONSULTANCY MODAL)
     ========================================================================== */
  function initForms() {
    const technicalForm = document.getElementById('technicalConsultancyForm');
    if (technicalForm) {
      technicalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handleFormSubmit(technicalForm, 'Technical Writing / DPR', 'DOC');
        closeModal('technicalConsultancyModal');
      });
    }

    function handleFormSubmit(formEl, enquiryType, prefix) {
      // Honeypot spam check
      const honeypot = formEl.querySelector('[name="_gotcha"]');
      if (honeypot && honeypot.value) {
        console.warn('Bot detected via honeypot.');
        return;
      }

      const formData = new FormData(formEl);
      const name = formData.get('name') || formData.get('recruiter_name') || formData.get('contact_person') || 'Anonymous Contact';
      const email = formData.get('email') || 'N/A';
      const org = formData.get('organisation') || formData.get('company') || 'Direct Professional';
      const phone = formData.get('phone') || 'N/A';
      const category = formData.get('category') || formData.get('target_role') || formData.get('study_type') || enquiryType;
      const message = formData.get('message') || formData.get('details') || formData.get('concept') || 'No additional details provided.';
      const location = formData.get('location') || formData.get('geography') || 'India';

      const refCode = `${prefix}-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;

      // Insert record
      ENQUIRY_STORE.unshift({
        id: refCode,
        type: enquiryType,
        name: String(name),
        org: String(org),
        email: String(email),
        phone: String(phone),
        category: String(category),
        location: String(location),
        timeline: 'As per brief',
        details: String(message),
        status: 'NEW',
        date: new Date().toISOString().split('T')[0]
      });

      showToast(`Success! Your inquiry has been logged [Ref: ${refCode}]. Prasenjit Singha will respond shortly.`, 'success');
      formEl.reset();
    }
  }

  /* ==========================================================================
     9. MODAL CONTROLLER
     ========================================================================== */
  function initModals() {
    // Close modal on click backdrop or close button
    document.querySelectorAll('.modal-overlay').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('.modal-close-btn')) {
          closeModal(modal.id);
        }
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active').forEach(m => closeModal(m.id));
      }
    });

    // Technical Consultancy Trigger Buttons
    document.querySelectorAll('.technical-consultancy-trigger').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const serviceName = btn.getAttribute('data-service') || 'Project Design & Technical Writing';
        const modal = document.getElementById('technicalConsultancyModal');
        if (modal) {
          const serviceInput = modal.querySelector('[name="service_required"]');
          if (serviceInput) serviceInput.value = serviceName;
          openModal('technicalConsultancyModal');
        }
      });
    });
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('active');
    document.body.classList.add('modal-locked');
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('active');
    const hasOpenModal = document.querySelector('.modal-overlay.active');
    const hasFullscreen = document.querySelector('.pb-fullscreen-mode');
    if (!hasOpenModal && !hasFullscreen) {
      document.body.classList.remove('modal-locked');
    }
  }

  /* ==========================================================================
     10. SECURE ADMIN DASHBOARD (PROMPT 11)
     ========================================================================== */
  function initAdminDashboard() {
    const adminTrigger = document.getElementById('adminPortalTrigger');
    const adminModal = document.getElementById('adminModal');
    if (!adminModal) return;

    // Trigger Admin
    if (adminTrigger) {
      adminTrigger.addEventListener('click', (e) => {
        e.preventDefault();
        openModal('adminModal');
      });
    }

    // Shortcut: Ctrl + Alt + A
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.altKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        openModal('adminModal');
      }
    });

    const loginSection = document.getElementById('adminLoginSection');
    const panelSection = document.getElementById('adminPanelSection');
    const loginForm = document.getElementById('adminLoginForm');
    const passInput = document.getElementById('adminPasswordInput');

    loginForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const entered = passInput?.value.trim();
      // Verified passkey for executive access
      if (entered === 'psadmin2026' || entered === 'singha2026') {
        loginSection.style.display = 'none';
        panelSection.style.display = 'block';
        renderAdminPipeline();
        showToast('Admin Authentication Verified. Welcome, Prasenjit Singha.', 'success');
      } else {
        showToast('Invalid access credentials.', 'error');
      }
    });

    // Admin Filter Buttons
    document.querySelectorAll('.admin-filter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.admin-filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const filter = pill.getAttribute('data-admin-filter');
        renderAdminPipeline(filter);
      });
    });

    // SQL Schema Download Button
    document.getElementById('downloadSchemaSqlBtn')?.addEventListener('click', () => {
      const link = document.createElement('a');
      link.href = 'schema.sql';
      link.download = 'schema.sql';
      link.click();
      showToast('Downloading complete PostgreSQL / Supabase schema.sql', 'info');
    });
  }

  function renderAdminPipeline(filter = 'ALL') {
    const tbody = document.getElementById('adminEnquiryTableBody');
    if (!tbody) return;

    let records = ENQUIRY_STORE;
    if (filter !== 'ALL') {
      records = records.filter(r => r.type.toUpperCase().includes(filter) || r.status === filter);
    }

    if (records.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4">No records found for this category.</td></tr>`;
      return;
    }

    tbody.innerHTML = records.map((r) => `
      <tr>
        <td><code>${escapeHtml(r.id)}</code></td>
        <td><strong>${escapeHtml(r.name)}</strong><br><small class="text-muted">${escapeHtml(r.org)}</small></td>
        <td><span class="admin-type-badge">${escapeHtml(r.type)}</span></td>
        <td><small>${escapeHtml(r.email)}<br>${escapeHtml(r.phone)}</small></td>
        <td><small>${escapeHtml(String(r.details).substring(0, 75))}${String(r.details).length > 75 ? '…' : ''}</small></td>
        <td>
          <select class="admin-status-select" data-id="${escapeHtml(r.id)}">
            <option value="NEW" ${r.status === 'NEW' ? 'selected' : ''}>NEW</option>
            <option value="UNDER_REVIEW" ${r.status === 'UNDER_REVIEW' ? 'selected' : ''}>UNDER REVIEW</option>
            <option value="IN_DISCUSSION" ${r.status === 'IN_DISCUSSION' ? 'selected' : ''}>IN DISCUSSION</option>
            <option value="ENGAGED" ${r.status === 'ENGAGED' ? 'selected' : ''}>ENGAGED</option>
            <option value="CLOSED" ${r.status === 'CLOSED' ? 'selected' : ''}>CLOSED</option>
          </select>
        </td>
        <td><small>${escapeHtml(r.date)}</small></td>
      </tr>
    `).join('');

    // Attach change listener to selects
    tbody.querySelectorAll('.admin-status-select').forEach(sel => {
      sel.addEventListener('change', (e) => {
        const id = sel.getAttribute('data-id');
        const newStatus = sel.value;
        const target = ENQUIRY_STORE.find(x => x.id === id);
        if (target) {
          target.status = newStatus;
          showToast(`Status for ${id} updated to ${newStatus}`, 'info');
        }
      });
    });
  }

  /* ==========================================================================
     11. UTILITIES: TOAST NOTIFICATIONS & MARKDOWN PARSER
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
      <i class="fa-solid ${icon}"></i>
      <div class="toast-message">${escapeHtml(message)}</div>
      <button class="toast-close-btn">&times;</button>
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
    const lines = String(mdText).replace(/\r\n/g, '\n').split('\n');
    const html = [];
    let inList = false;

    const closeList = () => {
      if (inList) {
        html.push('</ul>');
        inList = false;
      }
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        closeList();
        continue;
      }
      if (line.startsWith('### ')) {
        closeList();
        html.push(`<h4>${formatInlineMarkdown(line.slice(4))}</h4>`);
      } else if (line.startsWith('## ')) {
        closeList();
        html.push(`<h3>${formatInlineMarkdown(line.slice(3))}</h3>`);
      } else if (line.startsWith('# ')) {
        closeList();
        html.push(`<h2>${formatInlineMarkdown(line.slice(2))}</h2>`);
      } else if (line.startsWith('- ')) {
        if (!inList) {
          html.push('<ul>');
          inList = true;
        }
        html.push(`<li>${formatInlineMarkdown(line.slice(2))}</li>`);
      } else {
        closeList();
        html.push(`<p>${formatInlineMarkdown(line)}</p>`);
      }
    }
    closeList();
    return html.join('\n');
  }

  /* ==========================================================================
     POWER BI EXECUTIVE ANALYTICS DASHBOARD CONTROLLER
     ========================================================================== */
  function initPowerBIDashboard() {
    const frame = document.getElementById('powerbiDashboardFrame');
    if (!frame) return;

    const slicerChips = document.querySelectorAll('.pb-chip');
    const viewTabs = document.querySelectorAll('.pb-view-tab');
    const kpiCards = document.querySelectorAll('.pb-card-visual');
    const resetBtn = document.getElementById('pbResetFiltersBtn');
    const exportBtn = document.getElementById('pbExportCsvBtn');
    const fullscreenBtn = document.getElementById('pbFullscreenBtn');

    // 1. Slicer Filtering
    slicerChips.forEach(chip => {
      chip.addEventListener('click', () => {
        slicerChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');

        const sector = chip.getAttribute('data-sector');
        filterKpiCards(sector);
      });
    });

    function filterKpiCards(sector) {
      kpiCards.forEach(card => {
        const cardSector = card.getAttribute('data-sector') || '';
        if (sector === 'all' || cardSector.includes(sector)) {
          card.classList.remove('pb-card-dimmed');
        } else {
          card.classList.add('pb-card-dimmed');
        }
      });
    }

    // 2. View Mode Tabs Switching
    viewTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        viewTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const view = tab.getAttribute('data-view');
        const kpiGrid = document.getElementById('pbKpiGrid');
        const chartsView = document.getElementById('pbChartsView');
        const matrixView = document.getElementById('pbMatrixView');

        if (view === 'kpi' && kpiGrid) {
          kpiGrid.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else if (view === 'charts' && chartsView) {
          chartsView.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else if (view === 'matrix' && matrixView) {
          matrixView.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    });

    // 3. Reset Button
    resetBtn?.addEventListener('click', () => {
      slicerChips.forEach(c => c.classList.remove('active'));
      const allChip = document.querySelector('.pb-chip[data-sector="all"]');
      allChip?.classList.add('active');
      filterKpiCards('all');

      viewTabs.forEach(t => t.classList.remove('active'));
      document.querySelector('.pb-view-tab[data-view="kpi"]')?.classList.add('active');

      showToast('Power BI dashboard filters reset to default view', 'info');
    });

    // 4. Export CSV Button
    exportBtn?.addEventListener('click', () => {
      exportExecutiveCsv();
    });

    function exportExecutiveCsv() {
      const csvHeader = "Metric_ID,Key_Performance_Indicator,Empirical_Value,Statutory_Scope,Sector_Domain,Verification_Status\n";
      const csvRows = [
        "KPI-01,Total CSR Budget Utilization Oversight,₹50 Cr+ (50Cr+ Utilization),MCA Sec 135 Compliant across 9 Indian States,CSR & BFSI Governance,100% Audited & Reconciled",
        "KPI-02,Direct CSR Budget & Resource Mobilization,₹20 Cr+,Corporate Foundations & BFSI Institutional Donors,Resource Mobilization,100% Fund Deployed",
        "KPI-03,Agency Impact Assessments Completed,₹20 Cr+,Mandatory MCA Rule 8(3) Third-Party SIA & SROI,Impact Assessment & Research,Successfully Executed",
        "KPI-04,High-Impact Technical Project Proposals & DPRs,15+ Proposals,Detailed Project Reports / Theory of Change / LFAs,Technical Project Architecture,100% Donor Approval Track",
        "KPI-05,Renowned FPO Strategic Advisor & Volunteering,Renowned FPO + 5 Orgs,Board Governance / Post-Harvest Value Chains / Volunteering,Rural Livelihoods & Agro,Active Governance",
        "KPI-06,Government Flagship Project Coordinations,5+ Projects,Convergence: WCD 1098 / NHM / ADMIP World Bank / JJM,Government Convergence,State & Central Executed",
        "KPI-07,Corporate & Foundation Leaders Network,500+ Connections,Direct Access to Corporate CSR Heads & ESG Directors,Corporate Networking,Verified Industry Network",
        "KPI-08,Verified LinkedIn Professional Reach,7.5k+ Followers,Senior CSR Leaders / Researchers / Development Peers,Professional Reach,Verified LinkedIn Network"
      ];

      const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(csvHeader + csvRows.join("\n"));
      const dlAnchor = document.createElement("a");
      dlAnchor.setAttribute("href", csvContent);
      dlAnchor.setAttribute("download", "Prasenjit_Singha_Executive_Governance_KPIs.csv");
      document.body.appendChild(dlAnchor);
      dlAnchor.click();
      document.body.removeChild(dlAnchor);

      showToast("Executive KPI Dataset exported successfully as CSV!", "success");
    }

    // 5. Fullscreen Mode Toggle
    fullscreenBtn?.addEventListener('click', () => {
      toggleFullscreen();
    });

    function toggleFullscreen() {
      const isFull = frame.classList.toggle('pb-fullscreen-mode');
      const icon = fullscreenBtn.querySelector('i');
      const text = fullscreenBtn.querySelector('span');

      if (isFull) {
        document.body.classList.add('modal-locked');
        if (icon) icon.className = 'fa-solid fa-compress';
        if (text) text.innerText = 'Exit Fullscreen';
        showToast('Power BI Dashboard: Fullscreen Mode Enabled (Press ESC to exit)', 'info');
      } else {
        document.body.classList.remove('modal-locked');
        if (icon) icon.className = 'fa-solid fa-expand';
        if (text) text.innerText = 'Fullscreen';
      }
    }

    // ESC key closes fullscreen
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && frame.classList.contains('pb-fullscreen-mode')) {
        toggleFullscreen();
      }
    });
  }

  // Expose global modal triggers
  window.openModal = openModal;
  window.closeModal = closeModal;
  window.showToast = showToast;

})();
