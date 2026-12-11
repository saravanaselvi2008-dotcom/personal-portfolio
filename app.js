(() => {
  const state = {
    profile: null,
    skills: [],
    projects: [],
    skillFilter: 'All',
    projectFilter: 'All',
    dbEngine: 'SQL',
    requiresAdminKey: false
  };

  const els = {
    themeToggle: document.getElementById('theme-toggle'),
    themeIcon: document.getElementById('theme-icon'),
    navToggle: document.getElementById('nav-toggle'),
    navLinks: document.getElementById('nav-links'),
    dbBadge: document.getElementById('db-badge'),
    heroName: document.getElementById('hero-name'),
    heroHeadline: document.getElementById('hero-headline'),
    heroBio: document.getElementById('hero-bio'),
    heroGithub: document.getElementById('hero-github'),
    heroMeta: document.getElementById('hero-meta'),
    footerName: document.getElementById('footer-name'),
    currentYear: document.getElementById('current-year'),
    statProjects: document.getElementById('stat-projects'),
    statSkills: document.getElementById('stat-skills'),
    statEngine: document.getElementById('stat-engine'),
    skillsGrid: document.getElementById('skills-grid'),
    projectsGrid: document.getElementById('projects-grid'),
    skillFilters: document.getElementById('skill-filters'),
    projectFilters: document.getElementById('project-filters'),
    contactLinks: document.getElementById('contact-links'),
    contactForm: document.getElementById('contact-form'),
    contactFeedback: document.getElementById('contact-feedback'),
    projectModal: document.getElementById('project-modal'),
    closeProjectModal: document.getElementById('close-project-modal'),
    manageModal: document.getElementById('manage-modal'),
    openManageBtn: document.getElementById('open-manage-btn'),
    closeManageModal: document.getElementById('close-manage-modal'),
    adminKeyBox: document.getElementById('admin-key-box'),
    adminKeyInput: document.getElementById('admin-key-input'),
    projectForm: document.getElementById('project-form'),
    projId: document.getElementById('proj-id'),
    projTitle: document.getElementById('proj-title'),
    projCategory: document.getElementById('proj-category'),
    projSummary: document.getElementById('proj-summary'),
    projDescription: document.getElementById('proj-description'),
    projTech: document.getElementById('proj-tech'),
    projGithub: document.getElementById('proj-github'),
    projLive: document.getElementById('proj-live'),
    projSubmitBtn: document.getElementById('proj-submit-btn'),
    projResetBtn: document.getElementById('proj-reset-btn'),
    projectFormFeedback: document.getElementById('project-form-feedback'),
    manageProjectsList: document.getElementById('manage-projects-list'),
    skillForm: document.getElementById('skill-form'),
    skillName: document.getElementById('skill-name'),
    skillCategory: document.getElementById('skill-category'),
    skillLevel: document.getElementById('skill-level'),
    skillFormFeedback: document.getElementById('skill-form-feedback'),
    manageSkillsList: document.getElementById('manage-skills-list'),
    profileForm: document.getElementById('profile-form'),
    profName: document.getElementById('prof-name'),
    profLocation: document.getElementById('prof-location'),
    profHeadline: document.getElementById('prof-headline'),
    profBio: document.getElementById('prof-bio'),
    profEmail: document.getElementById('prof-email'),
    profGithub: document.getElementById('prof-github'),
    profLinkedin: document.getElementById('prof-linkedin'),
    profResume: document.getElementById('prof-resume'),
    profileFormFeedback: document.getElementById('profile-form-feedback'),
    manageMessagesList: document.getElementById('manage-messages-list'),
    refreshMessagesBtn: document.getElementById('refresh-messages-btn'),
    toast: document.getElementById('toast')
  };

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => {
      els.toast.hidden = true;
    }, 3200);
  }

  function setFeedback(el, message, isError = false) {
    el.textContent = message;
    el.className = `form-feedback ${isError ? 'error' : 'success'}`;
  }

  function adminHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    const key = els.adminKeyInput.value.trim();
    if (key) {
      headers['x-admin-key'] = key;
    }
    return headers;
  }

  async function apiFetch(url, options = {}) {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || `Request failed (${response.status})`);
    }
    return data;
  }

  // Theme handling
  function initTheme() {
    const saved = localStorage.getItem('portfolio_theme') || 'light';
    applyTheme(saved);
    els.themeToggle.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem('portfolio_theme', next);
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    els.themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  // Render functions
  function renderProfile() {
    const p = state.profile;
    if (!p) return;

    document.title = `${p.full_name} | Full-Stack Portfolio`;
    els.heroName.textContent = p.full_name;
    els.heroHeadline.textContent = p.headline;
    els.heroBio.textContent = p.bio;
    els.footerName.textContent = p.full_name;

    if (p.github_url) {
      els.heroGithub.href = p.github_url;
      els.heroGithub.hidden = false;
    } else {
      els.heroGithub.hidden = true;
    }

    const metaParts = [];
    if (p.location) metaParts.push(`📍 ${escapeHtml(p.location)}`);
    if (p.email) metaParts.push(`✉️ ${escapeHtml(p.email)}`);
    els.heroMeta.innerHTML = metaParts.map((item) => `<span>${item}</span>`).join('');

    const links = [];
    if (p.email) {
      links.push(`<a class="contact-link-item" href="mailto:${escapeHtml(p.email)}">✉️ ${escapeHtml(p.email)}</a>`);
    }
    if (p.github_url) {
      links.push(`<a class="contact-link-item" href="${escapeHtml(p.github_url)}" target="_blank" rel="noopener noreferrer">💻 GitHub: ${escapeHtml(p.github_url)}</a>`);
    }
    if (p.linkedin_url) {
      links.push(`<a class="contact-link-item" href="${escapeHtml(p.linkedin_url)}" target="_blank" rel="noopener noreferrer">🔗 LinkedIn Profile</a>`);
    }
    if (p.resume_url) {
      links.push(`<a class="contact-link-item" href="${escapeHtml(p.resume_url)}" target="_blank" rel="noopener noreferrer">📄 Resume / CV</a>`);
    }
    els.contactLinks.innerHTML = links.join('');

    // Populate profile edit form
    els.profName.value = p.full_name || '';
    els.profLocation.value = p.location || '';
    els.profHeadline.value = p.headline || '';
    els.profBio.value = p.bio || '';
    els.profEmail.value = p.email || '';
    els.profGithub.value = p.github_url || '';
    els.profLinkedin.value = p.linkedin_url || '';
    els.profResume.value = p.resume_url || '';
  }

  function renderSkills() {
    els.statSkills.textContent = state.skills.length;
    const filtered = state.skillFilter === 'All'
      ? state.skills
      : state.skills.filter((s) => s.category.toLowerCase() === state.skillFilter.toLowerCase());

    if (!filtered.length) {
      els.skillsGrid.innerHTML = '<p class="loading-text">No skills in this category yet.</p>';
    } else {
      els.skillsGrid.innerHTML = filtered.map((skill) => `
        <article class="skill-card">
          <div class="skill-top">
            <span class="skill-name">${escapeHtml(skill.name)}</span>
            <span class="skill-cat">${escapeHtml(skill.category)}</span>
          </div>
          <div class="skill-bar" aria-label="${escapeHtml(skill.name)} proficiency ${skill.level}%">
            <div class="skill-fill" style="width: ${Math.min(100, Math.max(0, Number(skill.level)))}%"></div>
          </div>
          <div class="skill-level">${Number(skill.level)}%</div>
        </article>
      `).join('');
    }

    renderManageSkillsList();
  }

  function renderProjects() {
    els.statProjects.textContent = state.projects.length;
    const filtered = state.projectFilter === 'All'
      ? state.projects
      : state.projects.filter((p) => p.category.toLowerCase() === state.projectFilter.toLowerCase());

    if (!filtered.length) {
      els.projectsGrid.innerHTML = '<p class="loading-text">No projects found for this filter.</p>';
    } else {
      els.projectsGrid.innerHTML = filtered.map((project) => {
        const tags = String(project.tech_stack || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);

        return `
          <article class="project-card">
            <div class="project-card-top">
              <span class="badge">${escapeHtml(project.category)}</span>
            </div>
            <h3 class="project-title">${escapeHtml(project.title)}</h3>
            <p class="project-summary">${escapeHtml(project.summary)}</p>
            <div class="tag-list">
              ${tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}
            </div>
            <div class="project-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-view-project="${project.id}">Details</button>
              ${project.github_url ? `<a href="${escapeHtml(project.github_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">GitHub</a>` : ''}
              ${project.live_url ? `<a href="${escapeHtml(project.live_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Live Demo</a>` : ''}
            </div>
          </article>
        `;
      }).join('');
    }

    renderManageProjectsList();
  }

  function renderManageProjectsList() {
    if (!state.projects.length) {
      els.manageProjectsList.innerHTML = '<p class="loading-text">No projects saved yet.</p>';
      return;
    }

    els.manageProjectsList.innerHTML = state.projects.map((p) => `
      <div class="manage-item">
        <div class="manage-item-info">
          <div class="manage-item-title">${escapeHtml(p.title)} <span class="badge">${escapeHtml(p.category)}</span></div>
          <div class="manage-item-sub">${escapeHtml(p.tech_stack)}</div>
        </div>
        <div class="manage-item-actions">
          <button type="button" class="btn btn-outline btn-sm" data-edit-project="${p.id}">Edit</button>
          <button type="button" class="btn btn-danger btn-sm" data-delete-project="${p.id}">Delete</button>
        </div>
      </div>
    `).join('');
  }

  function renderManageSkillsList() {
    if (!state.skills.length) {
      els.manageSkillsList.innerHTML = '<p class="loading-text">No skills saved yet.</p>';
      return;
    }

    els.manageSkillsList.innerHTML = state.skills.map((s) => `
      <div class="manage-item">
        <div class="manage-item-info">
          <div class="manage-item-title">${escapeHtml(s.name)}</div>
          <div class="manage-item-sub">${escapeHtml(s.category)} &bull; ${Number(s.level)}%</div>
        </div>
        <div class="manage-item-actions">
          <button type="button" class="btn btn-danger btn-sm" data-delete-skill="${s.id}">Delete</button>
        </div>
      </div>
    `).join('');
  }

  function openProjectModal(projectId) {
    const project = state.projects.find((p) => Number(p.id) === Number(projectId));
    if (!project) return;

    document.getElementById('modal-project-category').textContent = project.category;
    document.getElementById('modal-project-title').textContent = project.title;
    document.getElementById('modal-project-summary').textContent = project.summary;
    document.getElementById('modal-project-description').textContent = project.description;

    const tags = String(project.tech_stack || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    document.getElementById('modal-project-tags').innerHTML = tags
      .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
      .join('');

    const links = [];
    if (project.github_url) {
      links.push(`<a href="${escapeHtml(project.github_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">View on GitHub</a>`);
    }
    if (project.live_url) {
      links.push(`<a href="${escapeHtml(project.live_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Open Live Demo</a>`);
    }
    document.getElementById('modal-project-links').innerHTML = links.join('');
    els.projectModal.hidden = false;
  }

  const STATIC_FALLBACK_DATA = {
    engine: 'Static Preview',
    profile: {
      full_name: 'Saravana Selvi',
      headline: 'Full-Stack Developer & Software Engineer',
      bio: 'Passionate developer building clean, database-backed web applications and object-oriented Java systems. Experienced with HTML, CSS, JavaScript, Node.js, Express.js, Java, and relational databases (PostgreSQL, MySQL, SQLite).',
      location: 'India',
      email: 'saravanaselvi2008@example.com',
      github_url: 'https://github.com/saravanaselvi2008-dotcom',
      linkedin_url: '',
      resume_url: ''
    },
    skills: [
      { id: 1, name: 'HTML5', category: 'Frontend', level: 92 },
      { id: 2, name: 'CSS3', category: 'Frontend', level: 88 },
      { id: 3, name: 'JavaScript (ES6+)', category: 'Frontend', level: 86 },
      { id: 4, name: 'Node.js', category: 'Backend', level: 84 },
      { id: 5, name: 'Express.js', category: 'Backend', level: 85 },
      { id: 6, name: 'Java (OOP / JDBC)', category: 'Backend', level: 90 },
      { id: 7, name: 'PostgreSQL', category: 'Database', level: 82 },
      { id: 8, name: 'SQLite / MySQL', category: 'Database', level: 85 },
      { id: 9, name: 'Git & GitHub', category: 'Tools', level: 88 }
    ],
    projects: [
      {
        id: 1,
        title: 'Personal Portfolio Website',
        summary: 'Full-stack personal portfolio with dynamic project, skill, profile, and contact management.',
        description:
          'Built with an HTML/CSS/JavaScript frontend, a RESTful Node.js + Express.js backend, and dual PostgreSQL/SQLite persistence. Includes category filtering, dark/light themes, live CRUD dashboard, and deployment configs for Heroku and Vercel.',
        category: 'Full-Stack',
        tech_stack: 'HTML5, CSS3, JavaScript, Node.js, Express.js, PostgreSQL, SQLite',
        github_url: 'https://github.com/saravanaselvi2008-dotcom/personal-portfolio',
        live_url: 'https://saravanaselvi2008-dotcom.github.io/personal-portfolio/'
      },
      {
        id: 2,
        title: 'BookNest — Library Management System',
        summary: 'Layered Java & JDBC library application supporting book inventory, member limits, and automated fine calculation.',
        description:
          'A 3-tier console application built in Java using the DAO design pattern. Supports physical copy tracking, a 3-book borrowing limit per member, automated Rs. 2/day late fine calculation after 7 days, overloaded search, and relational database persistence (SQLite/MySQL/PostgreSQL).',
        category: 'Backend',
        tech_stack: 'Java, OOP, JDBC, DAO Pattern, SQLite, MySQL, Maven',
        github_url: 'https://github.com/saravanaselvi2008-dotcom/java-project',
        live_url: ''
      },
      {
        id: 3,
        title: 'CineBook — Movie Ticket Booking Counter',
        summary: 'Object-oriented cinema ticket counter with live 5x8 seat maps, pricing tiers, coupons, and booking cancellation.',
        description:
          'Console-based movie ticket booking system featuring enum-driven pricing tiers (Regular, Premium, VIP), Bookable interface abstraction, 2D seat grids, coupon discounts, auto-generated booking IDs, all-or-nothing seat validation, and 80% refund cancellation logic.',
        category: 'Backend',
        tech_stack: 'Java, OOP, Enums, Interfaces, Automated Unit Tests',
        github_url: 'https://github.com/saravanaselvi2008-dotcom',
        live_url: ''
      }
    ]
  };

  async function loadPortfolio() {
    try {
      const data = await apiFetch('/api/portfolio');
      state.profile = data.profile;
      state.skills = data.skills || [];
      state.projects = data.projects || [];
      state.dbEngine = data.engine || 'SQL';
      state.requiresAdminKey = Boolean(data.requiresAdminKey);

      els.dbBadge.textContent = `Live ${state.dbEngine} Backend`;
      els.statEngine.textContent = state.dbEngine === 'PostgreSQL' ? 'Postgres' : 'SQLite';
      els.adminKeyBox.hidden = !state.requiresAdminKey;

      renderProfile();
      renderSkills();
      renderProjects();
    } catch (_err) {
      // Static hosting (e.g. GitHub Pages) has no Express API; render built-in showcase data cleanly
      state.profile = STATIC_FALLBACK_DATA.profile;
      state.skills = STATIC_FALLBACK_DATA.skills;
      state.projects = STATIC_FALLBACK_DATA.projects;
      state.dbEngine = 'Static';
      state.requiresAdminKey = false;

      els.dbBadge.textContent = 'GitHub Pages Preview';
      els.statEngine.textContent = 'Static';
      els.adminKeyBox.hidden = true;

      renderProfile();
      renderSkills();
      renderProjects();
    }
  }

  async function loadMessages() {
    els.manageMessagesList.innerHTML = '<p class="loading-text">Loading messages...</p>';
    try {
      const data = await apiFetch('/api/messages', { headers: adminHeaders() });
      const messages = data.messages || [];
      if (!messages.length) {
        els.manageMessagesList.innerHTML = '<p class="loading-text">No contact messages yet.</p>';
        return;
      }
      els.manageMessagesList.innerHTML = messages.map((m) => `
        <div class="manage-item">
          <div class="manage-item-info">
            <div class="manage-item-title">${escapeHtml(m.subject)} — ${escapeHtml(m.sender_name)}</div>
            <div class="manage-item-sub">${escapeHtml(m.sender_email)} &bull; ${new Date(m.created_at).toLocaleString()}</div>
            <p style="margin: 0.45rem 0 0; font-size: 0.88rem;">${escapeHtml(m.body)}</p>
          </div>
        </div>
      `).join('');
    } catch (err) {
      els.manageMessagesList.innerHTML = `<p class="form-feedback error">${escapeHtml(err.message)}</p>`;
    }
  }

  function resetProjectForm() {
    els.projId.value = '';
    els.projectForm.reset();
    els.projSubmitBtn.textContent = 'Save Project';
  }

  function bindEvents() {
    els.navToggle.addEventListener('click', () => {
      const isOpen = els.navLinks.classList.toggle('open');
      els.navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    els.skillFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      els.skillFilters.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.skillFilter = btn.dataset.category;
      renderSkills();
    });

    els.projectFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      els.projectFilters.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.projectFilter = btn.dataset.category;
      renderProjects();
    });

    els.projectsGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-view-project]');
      if (btn) openProjectModal(btn.dataset.viewProject);
    });

    els.closeProjectModal.addEventListener('click', () => {
      els.projectModal.hidden = true;
    });
    els.projectModal.addEventListener('click', (e) => {
      if (e.target === els.projectModal) els.projectModal.hidden = true;
    });

    els.openManageBtn.addEventListener('click', () => {
      els.manageModal.hidden = false;
      loadMessages();
    });
    els.closeManageModal.addEventListener('click', () => {
      els.manageModal.hidden = true;
    });
    els.manageModal.addEventListener('click', (e) => {
      if (e.target === els.manageModal) els.manageModal.hidden = true;
    });

    // Modal tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.tab).classList.add('active');
        if (btn.dataset.tab === 'tab-messages') loadMessages();
      });
    });

    els.refreshMessagesBtn.addEventListener('click', loadMessages);
    els.projResetBtn.addEventListener('click', resetProjectForm);

    // Contact form submission
    els.contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      setFeedback(els.contactFeedback, 'Sending...');
      try {
        await apiFetch('/api/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sender_name: document.getElementById('sender_name').value,
            sender_email: document.getElementById('sender_email').value,
            subject: document.getElementById('subject').value,
            body: document.getElementById('body').value
          })
        });
        els.contactForm.reset();
        setFeedback(els.contactFeedback, 'Message saved! Thank you for reaching out.');
        showToast('Message sent successfully');
      } catch (err) {
        setFeedback(els.contactFeedback, err.message, true);
      }
    });

    // Save project (create or update)
    els.projectForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = els.projId.value.trim();
      const payload = {
        title: els.projTitle.value,
        category: els.projCategory.value,
        summary: els.projSummary.value,
        description: els.projDescription.value,
        tech_stack: els.projTech.value,
        github_url: els.projGithub.value,
        live_url: els.projLive.value
      };

      try {
        if (id) {
          await apiFetch(`/api/projects/${id}`, {
            method: 'PUT',
            headers: adminHeaders(),
            body: JSON.stringify(payload)
          });
          setFeedback(els.projectFormFeedback, 'Project updated in database.');
        } else {
          await apiFetch('/api/projects', {
            method: 'POST',
            headers: adminHeaders(),
            body: JSON.stringify(payload)
          });
          setFeedback(els.projectFormFeedback, 'Project added to database.');
        }
        resetProjectForm();
        await loadPortfolio();
        showToast('Projects updated');
      } catch (err) {
        setFeedback(els.projectFormFeedback, err.message, true);
      }
    });

    // Edit or delete project from manage list
    els.manageProjectsList.addEventListener('click', async (e) => {
      const editBtn = e.target.closest('[data-edit-project]');
      if (editBtn) {
        const proj = state.projects.find((p) => Number(p.id) === Number(editBtn.dataset.editProject));
        if (!proj) return;
        els.projId.value = proj.id;
        els.projTitle.value = proj.title;
        els.projCategory.value = proj.category;
        els.projSummary.value = proj.summary;
        els.projDescription.value = proj.description;
        els.projTech.value = proj.tech_stack;
        els.projGithub.value = proj.github_url || '';
        els.projLive.value = proj.live_url || '';
        els.projSubmitBtn.textContent = 'Update Project';
        return;
      }

      const delBtn = e.target.closest('[data-delete-project]');
      if (delBtn) {
        try {
          await apiFetch(`/api/projects/${delBtn.dataset.deleteProject}`, {
            method: 'DELETE',
            headers: adminHeaders()
          });
          await loadPortfolio();
          showToast('Project deleted');
        } catch (err) {
          setFeedback(els.projectFormFeedback, err.message, true);
        }
      }
    });

    // Add skill
    els.skillForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await apiFetch('/api/skills', {
          method: 'POST',
          headers: adminHeaders(),
          body: JSON.stringify({
            name: els.skillName.value,
            category: els.skillCategory.value,
            level: Number(els.skillLevel.value)
          })
        });
        els.skillForm.reset();
        els.skillLevel.value = 85;
        setFeedback(els.skillFormFeedback, 'Skill added to database.');
        await loadPortfolio();
        showToast('Skill saved');
      } catch (err) {
        setFeedback(els.skillFormFeedback, err.message, true);
      }
    });

    // Delete skill
    els.manageSkillsList.addEventListener('click', async (e) => {
      const delBtn = e.target.closest('[data-delete-skill]');
      if (!delBtn) return;
      try {
        await apiFetch(`/api/skills/${delBtn.dataset.deleteSkill}`, {
          method: 'DELETE',
          headers: adminHeaders()
        });
        await loadPortfolio();
        showToast('Skill deleted');
      } catch (err) {
        setFeedback(els.skillFormFeedback, err.message, true);
      }
    });

    // Update profile
    els.profileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await apiFetch('/api/profile', {
          method: 'PUT',
          headers: adminHeaders(),
          body: JSON.stringify({
            full_name: els.profName.value,
            location: els.profLocation.value,
            headline: els.profHeadline.value,
            bio: els.profBio.value,
            email: els.profEmail.value,
            github_url: els.profGithub.value,
            linkedin_url: els.profLinkedin.value,
            resume_url: els.profResume.value
          })
        });
        setFeedback(els.profileFormFeedback, 'Profile updated.');
        await loadPortfolio();
        showToast('Profile saved');
      } catch (err) {
        setFeedback(els.profileFormFeedback, err.message, true);
      }
    });
  }

  // Initialize
  els.currentYear.textContent = new Date().getFullYear();
  initTheme();
  bindEvents();
  loadPortfolio();
})();
