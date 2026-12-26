/**
 * ============================================================================
 *  Andy Lau — Main Interactive App
 *  - Hash Router (#home, #notes, #notes/<id>, #projects, #timeline, #shelf)
 *  - EN / 简体中文 Bilingual Toggle
 *  - Light / Dark Theme Persistence
 *  - Animated LLM Agent Hero Reasoning Trace
 *  - Native <dialog> Ctrl+K Agent Command Palette
 *  - Live .tex/.md Note Fetcher with Offline Fallback
 * ============================================================================
 */

(function () {
  const DATA = window.SITE_DATA;
  const MANIFEST = Array.isArray(window.NOTES_MANIFEST) ? window.NOTES_MANIFEST : [];

  const state = {
    lang: loadPref("andy-lang", "en"),
    theme: document.documentElement.getAttribute("data-theme") || "light",
    activeTraceId: DATA.agentTraces[0].id,
    traceTimers: [],
    notesFilter: "all",
    notesQuery: "",
    shelfFilter: "all",
    showRawSource: false,
    noteCache: new Map(),
    cmdSelectedIdx: 0,
    cmdFilteredItems: [],
    tocObserver: null
  };

  function loadPref(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      return val || fallback;
    } catch (_e) {
      return fallback;
    }
  }

  function savePref(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch (_e) {}
  }

  function t(obj) {
    if (obj == null) return "";
    if (typeof obj === "string") return obj;
    return obj[state.lang] ?? obj.en ?? "";
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getEmail() {
    return `${DATA.profile.emailUser}@${DATA.profile.emailDomain}`;
  }

  // ---------- Toast ----------
  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2200);
  }

  async function copyToClipboard(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      showToast(successMsg);
    } catch (_err) {
      showToast(text);
    }
  }

  // ---------- Theme & Language ----------
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    savePref("andy-theme", theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.textContent = theme === "dark" ? "☀" : "☾";
      btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    }
  }

  function applyChromeTranslations() {
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";

    document.querySelectorAll(".nav-link").forEach((link) => {
      const route = link.dataset.route;
      if (DATA.ui.nav[route]) {
        link.textContent = t(DATA.ui.nav[route]);
      }
    });

    const langBtn = document.getElementById("lang-toggle");
    if (langBtn) langBtn.textContent = state.lang === "en" ? "中文" : "EN";

    const cmdLabel = document.getElementById("cmd-trigger-label");
    if (cmdLabel) cmdLabel.textContent = t(DATA.ui.buttons.search);

    const cmdInput = document.getElementById("cmd-input");
    if (cmdInput) cmdInput.placeholder = t(DATA.ui.cmd.placeholder);

    const cmdHint = document.getElementById("cmd-hint-nav");
    if (cmdHint) cmdHint.textContent = t(DATA.ui.cmd.hintNav);

    const footerLeft = document.getElementById("footer-left");
    const footerRight = document.getElementById("footer-right");
    if (footerLeft) footerLeft.textContent = t(DATA.ui.footer.left);
    if (footerRight) footerRight.textContent = t(DATA.ui.footer.right);

    const isMac = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent);
    const kbdHint = document.getElementById("cmd-kbd-hint");
    if (kbdHint) kbdHint.textContent = isMac ? "⌘ K" : "Ctrl K";
  }

  // ---------- Routing ----------
  function parseRoute() {
    const raw = (window.location.hash || "#home").replace(/^#\/?/, "");
    if (!raw || raw === "home") return { view: "home" };
    if (raw.startsWith("notes/")) {
      const rest = raw.slice("notes/".length);
      const [noteId, anchor] = rest.split("::");
      return { view: "note-detail", noteId: decodeURIComponent(noteId), anchor };
    }
    if (["notes", "projects", "timeline", "shelf"].includes(raw)) {
      return { view: raw };
    }
    return { view: "home" };
  }

  function updateActiveNav(view) {
    const navKey = view === "note-detail" ? "notes" : view;
    document.querySelectorAll(".nav-link").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.route === navKey);
    });
  }

  function clearTraceTimers() {
    state.traceTimers.forEach((id) => clearTimeout(id));
    state.traceTimers = [];
  }

  function cleanupObservers() {
    if (state.tocObserver) {
      state.tocObserver.disconnect();
      state.tocObserver = null;
    }
  }

  // ---------- Views ----------
  function renderHome() {
    const p = DATA.profile;
    const recentNotes = MANIFEST.slice(0, 3);
    const featuredProjects = DATA.projects.slice(0, 2);

    return `
      <div class="view-enter">
        <section class="hero-wrapper">
          <div class="hero-grid">
            <div>
              <div class="hero-identity">
                <div class="avatar-frame" id="avatar-frame">
                  <img
                    src="${escapeHtml(p.avatarUrl)}"
                    alt="${escapeHtml(t(p.name))}"
                    loading="eager"
                    onerror="this.remove(); document.getElementById('avatar-fallback').style.display='flex';"
                  />
                  <div class="avatar-fallback" id="avatar-fallback" style="display:none;">
                    ${escapeHtml(p.monogram)}
                  </div>
                </div>
                <div>
                  <div class="eyebrow">
                    <span class="eyebrow-dot" aria-hidden="true"></span>
                    <span>${escapeHtml(t(p.roleTag))}</span>
                  </div>
                  <h1 class="hero-name">${escapeHtml(t(p.name))}</h1>
                  <p class="hero-affiliation">${escapeHtml(t(p.affiliation))}</p>
                </div>
              </div>

              <p class="hero-bio">${t(p.bio)}</p>

              <div class="interest-row" aria-label="Research interests">
                ${p.interests
                  .map((item) => `<span class="pill">${escapeHtml(t(item))}</span>`)
                  .join("")}
              </div>

              <div class="hero-actions">
                <a class="btn btn-primary" href="#notes">
                  <span>${escapeHtml(t(DATA.ui.buttons.exploreNotes))}</span>
                  <span aria-hidden="true">→</span>
                </a>
                <a
                  class="btn"
                  href="${escapeHtml(p.github)}"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>GitHub</span>
                  <span aria-hidden="true">↗</span>
                </a>
                <button type="button" class="btn" id="copy-email-btn">
                  <span>${escapeHtml(t(DATA.ui.buttons.copyEmail))}</span>
                </button>
              </div>
            </div>

            <aside class="trace-card" aria-label="Interactive LLM Agent Profile Trace">
              <div class="trace-header">
                <div class="trace-title-group">
                  <span class="trace-dot" aria-hidden="true"></span>
                  <span>Figure 1 · agent_profile.trace</span>
                </div>
                <button type="button" class="trace-replay" id="trace-replay-btn">
                  ${escapeHtml(t(DATA.ui.buttons.replayTrace))}
                </button>
              </div>
              <div class="trace-tabs" role="tablist">
                ${DATA.agentTraces
                  .map(
                    (tr) => `
                    <button
                      type="button"
                      role="tab"
                      class="trace-tab ${tr.id === state.activeTraceId ? "is-active" : ""}"
                      data-trace-id="${escapeHtml(tr.id)}"
                      aria-selected="${tr.id === state.activeTraceId}"
                    >${escapeHtml(tr.tab)}</button>
                  `
                  )
                  .join("")}
              </div>
              <div class="trace-body" id="trace-body"></div>
              <div class="trace-footer">
                <span>model: undergrad-agent-v1</span>
                <span>CUHK · Hong Kong</span>
              </div>
            </aside>
          </div>
        </section>

        <section class="section-block">
          <div class="section-header">
            <h2 class="section-title">${escapeHtml(t(DATA.ui.sections.recentNotes))}</h2>
            <a class="section-link" href="#notes">${escapeHtml(t(DATA.ui.buttons.viewAll))}</a>
          </div>
          <div class="cards-grid">
            ${recentNotes.map((note) => renderNoteCard(note)).join("")}
          </div>
        </section>

        <section class="section-block">
          <div class="section-header">
            <h2 class="section-title">${escapeHtml(t(DATA.ui.sections.featuredProjects))}</h2>
            <a class="section-link" href="#projects">${escapeHtml(t(DATA.ui.buttons.viewAll))}</a>
          </div>
          <div class="cards-grid-2">
            ${featuredProjects.map((proj) => renderProjectCard(proj)).join("")}
          </div>
        </section>

        <section class="section-block">
          <div class="section-header">
            <h2 class="section-title">${escapeHtml(t(DATA.ui.sections.nowPreview))}</h2>
            <a class="section-link" href="#shelf">${escapeHtml(t(DATA.ui.buttons.viewAll))}</a>
          </div>
          <div class="now-grid">
            ${DATA.now.items
              .map(
                (item) => `
                <div class="now-item">
                  <div class="now-label">${escapeHtml(t(item.label))}</div>
                  <div class="now-value">${escapeHtml(t(item.value))}</div>
                </div>
              `
              )
              .join("")}
          </div>
        </section>
      </div>
    `;
  }

  function playAgentTrace(traceId) {
    clearTraceTimers();
    const trace = DATA.agentTraces.find((tr) => tr.id === traceId) || DATA.agentTraces[0];
    state.activeTraceId = trace.id;

    document.querySelectorAll(".trace-tab").forEach((tab) => {
      const active = tab.dataset.traceId === trace.id;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    const container = document.getElementById("trace-body");
    if (!container) return;

    container.innerHTML = trace.steps
      .map(
        (step) => `
        <div class="trace-step" data-kind="${escapeHtml(step.kind)}">
          <div class="trace-label">${escapeHtml(t(step.label))}</div>
          <div class="trace-text">${escapeHtml(t(step.text))}</div>
        </div>
      `
      )
      .join("");

    const stepEls = Array.from(container.querySelectorAll(".trace-step"));
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    stepEls.forEach((el, idx) => {
      if (prefersReduced) {
        el.classList.add("is-visible");
      } else {
        const timer = setTimeout(() => el.classList.add("is-visible"), 110 + idx * 230);
        state.traceTimers.push(timer);
      }
    });
  }

  function renderNoteCard(note) {
    const statusClass = note.status === "polished" ? "badge-polished" : "badge-draft";
    const statusText =
      note.status === "polished"
        ? t(DATA.ui.notesMeta.polishedBadge)
        : t(DATA.ui.notesMeta.draftBadge);

    return `
      <article class="card card-interactive" data-open-note="${escapeHtml(note.id)}" tabindex="0" role="link">
        <div class="card-meta">
          <span class="course-code">${escapeHtml(note.courseCode || note.format.toUpperCase())}</span>
          <span class="badge ${statusClass}">${escapeHtml(statusText)}</span>
        </div>
        <h3 class="card-title">${escapeHtml(note.title)}</h3>
        <p class="card-desc">${escapeHtml(note.summary || "")}</p>
        <div class="card-tags">
          <span class="tag">${escapeHtml(note.subject || "CS")}</span>
          <span class="tag">${escapeHtml(note.term || "Undergrad")}</span>
          <span class="tag">.${escapeHtml(note.format)}</span>
        </div>
      </article>
    `;
  }

  function renderNotesList() {
    const subjects = ["all", ...Array.from(new Set(MANIFEST.map((n) => n.subject).filter(Boolean)))];
    const query = state.notesQuery.trim().toLowerCase();

    const filtered = MANIFEST.filter((n) => {
      const matchSubj = state.notesFilter === "all" || n.subject === state.notesFilter;
      if (!matchSubj) return false;
      if (!query) return true;
      const hay = [
        n.title,
        n.courseCode,
        n.subject,
        n.term,
        n.summary,
        ...(n.topics || [])
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(query);
    });

    return `
      <div class="view-enter">
        <div class="page-header">
          <h1 class="page-title">${escapeHtml(t(DATA.ui.sections.notesTitle))}</h1>
          <p class="section-subtitle">${escapeHtml(t(DATA.ui.sections.notesSubtitle))}</p>
        </div>

        <div class="filter-bar">
          <div class="filter-pills">
            ${subjects
              .map((subj) => {
                const label = subj === "all" ? t(DATA.ui.notesMeta.allSubjects) : subj;
                return `<button type="button" class="filter-pill ${
                  state.notesFilter === subj ? "is-active" : ""
                }" data-note-filter="${escapeHtml(subj)}">${escapeHtml(label)}</button>`;
              })
              .join("")}
          </div>
          <input
            type="search"
            id="notes-search-input"
            class="search-input"
            value="${escapeHtml(state.notesQuery)}"
            placeholder="${escapeHtml(t(DATA.ui.notesMeta.searchPlaceholder))}"
            aria-label="Filter notes"
          />
        </div>

        ${
          filtered.length
            ? `<div class="cards-grid">${filtered.map(renderNoteCard).join("")}</div>`
            : `<div class="card"><p class="card-desc">${escapeHtml(t(DATA.ui.notesMeta.emptyState))}</p></div>`
        }
      </div>
    `;
  }

  async function loadNoteContent(note) {
    if (state.noteCache.has(note.id)) {
      return state.noteCache.get(note.id);
    }

    let rawText = null;
    try {
      const res = await fetch(encodeURI(note.path), { cache: "no-cache" });
      if (res.ok) {
        rawText = await res.text();
      }
    } catch (_err) {
      // Expected on file:// local preview; fall back cleanly below
    }

    if (!rawText && note.fallbackContent) {
      rawText = note.fallbackContent;
    }

    const parsed = window.NoteParser.parse(rawText || "", note.format, note.title);
    state.noteCache.set(note.id, parsed);
    return parsed;
  }

  async function renderNoteDetail(noteId, anchor) {
    const app = document.getElementById("app");
    const note = MANIFEST.find((n) => n.id.toLowerCase() === noteId.toLowerCase());

    if (!note) {
      app.innerHTML = `
        <div class="view-enter">
          <a class="reader-breadcrumb" href="#notes">${escapeHtml(t(DATA.ui.buttons.backToNotes))}</a>
          <div class="card">
            <h1 class="card-title">Note not found</h1>
            <p class="card-desc">Could not locate "${escapeHtml(noteId)}" inside <code>notes/</code>.</p>
          </div>
        </div>
      `;
      return;
    }

    const parsed = await loadNoteContent(note);
    const statusClass = note.status === "polished" ? "badge-polished" : "badge-draft";
    const statusText =
      note.status === "polished"
        ? t(DATA.ui.notesMeta.polishedBadge)
        : t(DATA.ui.notesMeta.draftBadge);

    app.innerHTML = `
      <div class="view-enter">
        <a class="reader-breadcrumb" href="#notes">${escapeHtml(t(DATA.ui.buttons.backToNotes))}</a>

        <div class="reader-layout">
          <article>
            <header class="reader-header">
              <div class="card-meta">
                <span class="course-code">${escapeHtml(note.courseCode || "")}</span>
                <span class="badge ${statusClass}">${escapeHtml(statusText)}</span>
              </div>
              <h1 class="reader-title">${escapeHtml(parsed.title || note.title)}</h1>
              <div class="reader-meta-row">
                <span>${escapeHtml(note.subject || "")}</span>
                <span>·</span>
                <span>${escapeHtml(note.term || "")}</span>
                <span>·</span>
                <span><code>${escapeHtml(note.path)}</code></span>
              </div>

              ${
                note.status !== "polished"
                  ? `<div class="working-banner">
                      <span aria-hidden="true">✎</span>
                      <span>${escapeHtml(t(DATA.ui.notesMeta.workingBanner))}</span>
                    </div>`
                  : ""
              }

              <div class="reader-toolbar">
                <button type="button" class="btn btn-sm" id="toggle-raw-btn">
                  ${escapeHtml(
                    state.showRawSource
                      ? t(DATA.ui.buttons.viewRendered)
                      : t(DATA.ui.buttons.viewSource)
                  )}
                </button>
              </div>
            </header>

            ${
              state.showRawSource
                ? `<pre class="raw-source-box">${escapeHtml(parsed.sanitizedSource)}</pre>`
                : `<div class="note-prose" id="note-prose">${parsed.html}</div>`
            }
          </article>

          ${
            !state.showRawSource && parsed.toc.length
              ? `<aside class="toc-panel" aria-label="Table of contents">
                  <h2 class="toc-heading">${escapeHtml(t(DATA.ui.notesMeta.toc))}</h2>
                  <ul class="toc-list">
                    ${parsed.toc
                      .map(
                        (item) => `
                        <li>
                          <a class="toc-link" href="#notes/${encodeURIComponent(note.id)}::${escapeHtml(item.id)}" data-toc-id="${escapeHtml(item.id)}">
                            ${escapeHtml(item.text)}
                          </a>
                        </li>
                      `
                      )
                      .join("")}
                  </ul>
                </aside>`
              : ""
          }
        </div>
      </div>
    `;

    // Bind raw source toggle
    const rawBtn = document.getElementById("toggle-raw-btn");
    if (rawBtn) {
      rawBtn.addEventListener("click", () => {
        state.showRawSource = !state.showRawSource;
        renderNoteDetail(noteId);
      });
    }

    // Bind Copy-TeX buttons on display equations
    app.querySelectorAll("[data-copy-tex]").forEach((btn) => {
      btn.textContent = t(DATA.ui.buttons.copyTex);
      btn.addEventListener("click", () => {
        const block = btn.closest(".math-block");
        const tex = block ? block.getAttribute("data-tex") || "" : "";
        copyToClipboard(tex, t(DATA.ui.buttons.copied));
      });
    });

    // Smooth TOC anchor clicks + scroll spy
    app.querySelectorAll(".toc-link").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const targetId = link.dataset.tocId;
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    if (!state.showRawSource && parsed.toc.length && "IntersectionObserver" in window) {
      const headings = parsed.toc
        .map((item) => document.getElementById(item.id))
        .filter(Boolean);
      const tocLinks = new Map(
        Array.from(app.querySelectorAll(".toc-link")).map((el) => [el.dataset.tocId, el])
      );

      state.tocObserver = new IntersectionObserver(
        (entries) => {
          const visible = entries.find((entry) => entry.isIntersecting);
          if (visible) {
            tocLinks.forEach((el) => el.classList.remove("is-active"));
            const active = tocLinks.get(visible.target.id);
            if (active) active.classList.add("is-active");
          }
        },
        { rootMargin: "-80px 0px -70% 0px", threshold: 0 }
      );
      headings.forEach((h) => state.tocObserver.observe(h));
    }

    if (anchor) {
      const target = document.getElementById(anchor);
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      }
    }
  }

  function renderProjectCard(proj) {
    const badgeCls =
      proj.status === "polished"
        ? "badge-polished"
        : proj.status === "active"
        ? "badge-active"
        : "badge-template";

    return `
      <article class="card">
        <div class="card-meta">
          <span class="course-code">${escapeHtml(proj.year)}</span>
          <span class="badge ${badgeCls}">${escapeHtml(t(proj.statusLabel))}</span>
        </div>
        <h3 class="card-title">${escapeHtml(t(proj.title))}</h3>
        <p class="card-desc">${escapeHtml(t(proj.summary))}</p>
        <div class="card-tags">
          ${proj.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}
        </div>
        ${
          proj.links && proj.links.length
            ? `<div style="margin-top: 8px; display:flex; gap:12px;">
                ${proj.links
                  .map((lnk) => {
                    const ext = lnk.url.startsWith("http");
                    return `<a class="section-link" href="${escapeHtml(lnk.url)}" ${
                      ext ? 'target="_blank" rel="noopener noreferrer"' : ""
                    }>${escapeHtml(t(lnk.label))} ${ext ? "↗" : "→"}</a>`;
                  })
                  .join("")}
              </div>`
            : ""
        }
      </article>
    `;
  }

  function renderProjects() {
    return `
      <div class="view-enter">
        <div class="page-header">
          <h1 class="page-title">${escapeHtml(t(DATA.ui.sections.projectsTitle))}</h1>
          <p class="section-subtitle">${escapeHtml(t(DATA.ui.sections.projectsSubtitle))}</p>
        </div>
        <div class="cards-grid-2">
          ${DATA.projects.map(renderProjectCard).join("")}
        </div>
      </div>
    `;
  }

  function renderTimeline() {
    return `
      <div class="view-enter">
        <div class="page-header">
          <h1 class="page-title">${escapeHtml(t(DATA.ui.sections.timelineTitle))}</h1>
          <p class="section-subtitle">${escapeHtml(t(DATA.ui.sections.timelineSubtitle))}</p>
        </div>
        <div class="timeline">
          ${DATA.timeline
            .map(
              (entry) => `
              <article class="timeline-item">
                <span class="timeline-dot" aria-hidden="true"></span>
                <div class="timeline-term">${escapeHtml(t(entry.term))}</div>
                <h2 class="timeline-title">${escapeHtml(t(entry.title))}</h2>
                <p class="card-desc">${escapeHtml(t(entry.description))}</p>
                ${
                  entry.highlights && entry.highlights.length
                    ? `<ul class="timeline-list">
                        ${entry.highlights.map((h) => `<li>${escapeHtml(t(h))}</li>`).join("")}
                      </ul>`
                    : ""
                }
              </article>
            `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  function renderShelf() {
    const categories = ["all", "papers", "anime", "music", "games"];
    const items =
      state.shelfFilter === "all"
        ? DATA.shelf
        : DATA.shelf.filter((item) => item.category === state.shelfFilter);

    return `
      <div class="view-enter">
        <div class="page-header">
          <h1 class="page-title">${escapeHtml(t(DATA.ui.sections.shelfTitle))}</h1>
          <p class="section-subtitle">${escapeHtml(t(DATA.ui.sections.shelfSubtitle))}</p>
        </div>

        <section class="now-card">
          <div class="card-meta">
            <h2 class="section-title" style="font-size:1.35rem;">${escapeHtml(t(DATA.ui.sections.nowPreview))}</h2>
            <span class="badge badge-active">${escapeHtml(t(DATA.now.updated))}</span>
          </div>
          <div class="now-grid">
            ${DATA.now.items
              .map(
                (item) => `
                <div class="now-item">
                  <div class="now-label">${escapeHtml(t(item.label))}</div>
                  <div class="now-value">${escapeHtml(t(item.value))}</div>
                </div>
              `
              )
              .join("")}
          </div>
        </section>

        <div class="filter-bar">
          <div class="filter-pills">
            ${categories
              .map(
                (cat) => `
                <button
                  type="button"
                  class="filter-pill ${state.shelfFilter === cat ? "is-active" : ""}"
                  data-shelf-filter="${escapeHtml(cat)}"
                >${escapeHtml(t(DATA.ui.shelfFilters[cat]))}</button>
              `
              )
              .join("")}
          </div>
        </div>

        <div class="cards-grid">
          ${items
            .map(
              (item) => `
              <article class="card">
                <div class="card-meta">
                  <span class="badge">${escapeHtml(t(item.categoryLabel))}</span>
                  <span class="shelf-rating" aria-label="Rating">${escapeHtml(item.rating)}</span>
                </div>
                <h3 class="card-title">${escapeHtml(t(item.title))}</h3>
                <div class="course-code" style="font-weight:500; color:var(--ink-muted);">${escapeHtml(item.creator)}</div>
                <p class="card-desc">${escapeHtml(t(item.note))}</p>
              </article>
            `
            )
            .join("")}
        </div>
      </div>
    `;
  }

  // ---------- Main Render Dispatcher ----------
  async function render() {
    clearTraceTimers();
    cleanupObservers();
    applyChromeTranslations();

    const route = parseRoute();
    updateActiveNav(route.view);

    const app = document.getElementById("app");
    if (!app) return;

    if (route.view === "note-detail") {
      await renderNoteDetail(route.noteId, route.anchor);
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    state.showRawSource = false;

    if (route.view === "home") {
      app.innerHTML = renderHome();
      playAgentTrace(state.activeTraceId);
      bindHomeEvents();
    } else if (route.view === "notes") {
      app.innerHTML = renderNotesList();
      bindNotesListEvents();
    } else if (route.view === "projects") {
      app.innerHTML = renderProjects();
    } else if (route.view === "timeline") {
      app.innerHTML = renderTimeline();
    } else if (route.view === "shelf") {
      app.innerHTML = renderShelf();
      bindShelfEvents();
    }

    bindNoteCardClicks();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function bindHomeEvents() {
    const emailBtn = document.getElementById("copy-email-btn");
    if (emailBtn) {
      emailBtn.addEventListener("click", () => {
        copyToClipboard(getEmail(), `${t(DATA.ui.buttons.emailCopied)}: ${getEmail()}`);
      });
    }

    const replayBtn = document.getElementById("trace-replay-btn");
    if (replayBtn) {
      replayBtn.addEventListener("click", () => playAgentTrace(state.activeTraceId));
    }

    document.querySelectorAll(".trace-tab").forEach((tab) => {
      tab.addEventListener("click", () => playAgentTrace(tab.dataset.traceId));
    });
  }

  function bindNoteCardClicks() {
    document.querySelectorAll("[data-open-note]").forEach((card) => {
      const open = () => {
        window.location.hash = `#notes/${encodeURIComponent(card.dataset.openNote)}`;
      };
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function bindNotesListEvents() {
    document.querySelectorAll("[data-note-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.notesFilter = btn.dataset.noteFilter;
        render();
      });
    });

    const input = document.getElementById("notes-search-input");
    if (input) {
      input.addEventListener("input", () => {
        const caret = input.selectionStart;
        state.notesQuery = input.value;
        const app = document.getElementById("app");
        app.innerHTML = renderNotesList();
        bindNotesListEvents();
        bindNoteCardClicks();
        const fresh = document.getElementById("notes-search-input");
        if (fresh) {
          fresh.focus();
          fresh.setSelectionRange(caret, caret);
        }
      });
    }
  }

  function bindShelfEvents() {
    document.querySelectorAll("[data-shelf-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.shelfFilter = btn.dataset.shelfFilter;
        render();
      });
    });
  }

  // ---------- Native <dialog> Agent Command Palette (Ctrl+K) ----------
  function buildCommandItems() {
    const items = [];

    // Notes & individual topics
    for (const note of MANIFEST) {
      items.push({
        group: t(DATA.ui.cmd.groups.notes),
        title: note.title,
        subtitle: note.courseCode || "Note",
        keywords: `${note.title} ${note.courseCode} ${note.subject} ${(note.topics || []).join(" ")}`,
        run: () => {
          window.location.hash = `#notes/${encodeURIComponent(note.id)}`;
        }
      });

      for (const topic of note.topics || []) {
        items.push({
          group: t(DATA.ui.cmd.groups.notes),
          title: `${note.courseCode || note.id} · ${topic}`,
          subtitle: "Topic",
          keywords: `${topic} ${note.title} ${note.courseCode}`,
          run: () => {
            const slug = topic
              .replace(/[^\w\u4e00-\u9fa5\s-]/g, "")
              .trim()
              .toLowerCase()
              .replace(/\s+/g, "-");
            window.location.hash = `#notes/${encodeURIComponent(note.id)}::${slug}`;
          }
        });
      }
    }

    // Pages
    ["home", "notes", "projects", "timeline", "shelf"].forEach((route) => {
      items.push({
        group: t(DATA.ui.cmd.groups.pages),
        title: t(DATA.ui.nav[route]),
        subtitle: `#${route}`,
        keywords: `${route} ${DATA.ui.nav[route].en} ${DATA.ui.nav[route].zh}`,
        run: () => {
          window.location.hash = `#${route}`;
        }
      });
    });

    // Projects
    DATA.projects.forEach((proj) => {
      items.push({
        group: t(DATA.ui.cmd.groups.projects),
        title: t(proj.title),
        subtitle: proj.year,
        keywords: `${proj.title.en} ${proj.title.zh} ${proj.tags.join(" ")}`,
        run: () => {
          window.location.hash = "#projects";
        }
      });
    });

    // Quick Actions
    items.push(
      {
        group: t(DATA.ui.cmd.groups.actions),
        title: t(DATA.ui.cmd.actions.toggleTheme),
        subtitle: state.theme === "dark" ? "→ Light" : "→ Dark",
        keywords: "theme dark light mode 主题 浅色 深色",
        run: () => applyTheme(state.theme === "dark" ? "light" : "dark")
      },
      {
        group: t(DATA.ui.cmd.groups.actions),
        title: t(DATA.ui.cmd.actions.toggleLang),
        subtitle: state.lang === "en" ? "→ 简体中文" : "→ EN",
        keywords: "language english chinese 中文 英文 语言",
        run: () => {
          state.lang = state.lang === "en" ? "zh" : "en";
          savePref("andy-lang", state.lang);
          render();
        }
      },
      {
        group: t(DATA.ui.cmd.groups.actions),
        title: t(DATA.ui.cmd.actions.copyEmail),
        subtitle: getEmail(),
        keywords: "email contact mail 邮箱 联系",
        run: () => copyToClipboard(getEmail(), `${t(DATA.ui.buttons.emailCopied)}: ${getEmail()}`)
      },
      {
        group: t(DATA.ui.cmd.groups.actions),
        title: t(DATA.ui.cmd.actions.openGithub),
        subtitle: "github.com/andylau-rei",
        keywords: "github code repo 仓库",
        run: () => window.open(DATA.profile.github, "_blank", "noopener,noreferrer")
      }
    );

    return items;
  }

  function renderCmdResults(query) {
    const resultsEl = document.getElementById("cmd-results");
    if (!resultsEl) return;

    const allItems = buildCommandItems();
    const q = (query || "").trim().toLowerCase();

    // If empty query, show curated overview (avoid flooding with 17 sub-topics)
    const filtered = q
      ? allItems.filter((item) =>
          `${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase().includes(q)
        )
      : allItems.filter((item) => item.subtitle !== "Topic");

    state.cmdFilteredItems = filtered.slice(0, 14);
    state.cmdSelectedIdx = 0;

    if (!state.cmdFilteredItems.length) {
      resultsEl.innerHTML = `<div class="cmd-empty">${escapeHtml(t(DATA.ui.cmd.empty))}</div>`;
      return;
    }

    let html = "";
    let lastGroup = null;
    state.cmdFilteredItems.forEach((item, idx) => {
      if (item.group !== lastGroup) {
        html += `<div class="cmd-group-label">${escapeHtml(item.group)}</div>`;
        lastGroup = item.group;
      }
      html += `
        <button type="button" class="cmd-item ${idx === 0 ? "is-selected" : ""}" data-cmd-idx="${idx}" role="option">
          <span>${escapeHtml(item.title)}</span>
          <span class="cmd-item-sub">${escapeHtml(item.subtitle)}</span>
        </button>
      `;
    });

    resultsEl.innerHTML = html;
    resultsEl.querySelectorAll(".cmd-item").forEach((btn) => {
      btn.addEventListener("click", () => executeCmdItem(Number(btn.dataset.cmdIdx)));
    });
  }

  function updateCmdSelection() {
    const resultsEl = document.getElementById("cmd-results");
    if (!resultsEl) return;
    resultsEl.querySelectorAll(".cmd-item").forEach((el, idx) => {
      const selected = idx === state.cmdSelectedIdx;
      el.classList.toggle("is-selected", selected);
      if (selected) el.scrollIntoView({ block: "nearest" });
    });
  }

  function executeCmdItem(idx) {
    const item = state.cmdFilteredItems[idx];
    const dialog = document.getElementById("cmd-palette");
    if (dialog && dialog.open) dialog.close();
    if (item && typeof item.run === "function") {
      item.run();
    }
  }

  function openCommandPalette() {
    const dialog = document.getElementById("cmd-palette");
    const input = document.getElementById("cmd-input");
    if (!dialog || !input) return;
    input.value = "";
    renderCmdResults("");
    if (!dialog.open) dialog.showModal();
    input.focus();
  }

  // ---------- Global Events & Init ----------
  function init() {
    applyTheme(state.theme);
    applyChromeTranslations();

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        applyTheme(state.theme === "dark" ? "light" : "dark");
      });
    }

    const langBtn = document.getElementById("lang-toggle");
    if (langBtn) {
      langBtn.addEventListener("click", () => {
        state.lang = state.lang === "en" ? "zh" : "en";
        savePref("andy-lang", state.lang);
        render();
      });
    }

    const mobileBtn = document.getElementById("mobile-menu-btn");
    const navLinks = document.getElementById("nav-links");
    if (mobileBtn && navLinks) {
      mobileBtn.addEventListener("click", () => {
        const open = navLinks.classList.toggle("is-open");
        mobileBtn.setAttribute("aria-expanded", String(open));
      });
      navLinks.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        mobileBtn.setAttribute("aria-expanded", "false");
      });
    }

    // Command Palette wiring
    const cmdBtn = document.getElementById("cmd-open-btn");
    const dialog = document.getElementById("cmd-palette");
    const cmdInput = document.getElementById("cmd-input");

    if (cmdBtn) cmdBtn.addEventListener("click", openCommandPalette);

    if (dialog) {
      // Light dismiss on backdrop click
      dialog.addEventListener("click", (e) => {
        if (e.target === dialog) dialog.close();
      });
    }

    if (cmdInput) {
      cmdInput.addEventListener("input", () => renderCmdResults(cmdInput.value));
      cmdInput.addEventListener("keydown", (e) => {
        if (!state.cmdFilteredItems.length) return;
        if (e.key === "ArrowDown") {
          e.preventDefault();
          state.cmdSelectedIdx = (state.cmdSelectedIdx + 1) % state.cmdFilteredItems.length;
          updateCmdSelection();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          state.cmdSelectedIdx =
            (state.cmdSelectedIdx - 1 + state.cmdFilteredItems.length) %
            state.cmdFilteredItems.length;
          updateCmdSelection();
        } else if (e.key === "Enter") {
          e.preventDefault();
          executeCmdItem(state.cmdSelectedIdx);
        }
      });
    }

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog && dialog.open) dialog.close();
        else openCommandPalette();
      } else if (
        e.key === "/" &&
        !(dialog && dialog.open) &&
        !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)
      ) {
        e.preventDefault();
        openCommandPalette();
      }
    });

    window.addEventListener("hashchange", render);
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
