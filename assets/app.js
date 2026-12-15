/* ==========================================================================
   Course Portal Engine — Navigation, Search, Progress, Theme & Print Mode
   ========================================================================== */

window.COURSE_APP = {
  currentId: "m00",
  studyAll: false,
  completed: new Set(),

  init() {
    try {
      const savedDone = JSON.parse(localStorage.getItem("pus_course_done_v1") || "[]");
      this.completed = new Set(savedDone);
      const savedTheme = localStorage.getItem("pus_course_theme_v1") || "light";
      document.documentElement.setAttribute("data-theme", savedTheme);
    } catch (_) {}

    window.COURSE_MODULES.sort((a, b) => Number(a.num) - Number(b.num));
    this.buildSearchIndex();
    this.bindControls();

    const hashId = location.hash.replace("#", "");
    if (hashId === "all") {
      this.studyAll = true;
      this.renderMain();
    } else {
      const exists = window.COURSE_MODULES.some(m => m.id === hashId);
      this.selectModule(exists ? hashId : "m00", false);
    }

    window.addEventListener("hashchange", () => {
      const id = location.hash.replace("#", "");
      if (id === "all") {
        this.studyAll = true;
        this.renderMain();
      } else if (window.COURSE_MODULES.some(m => m.id === id) && (id !== this.currentId || this.studyAll)) {
        this.studyAll = false;
        this.selectModule(id, false);
      }
    });
  },

  buildSearchIndex() {
    const tmp = document.createElement("div");
    this.index = window.COURSE_MODULES.map(m => {
      tmp.innerHTML = m.render();
      const plain = (tmp.textContent || "").replace(/\s+/g, " ").trim();
      return { id: m.id, num: m.num, title: m.title, subtitle: m.subtitle, text: plain };
    });
  },

  bindControls() {
    document.getElementById("theme-btn").onclick = () => {
      const cur = document.documentElement.getAttribute("data-theme") || "light";
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("pus_course_theme_v1", next); } catch (_) {}
      this.updateThemeBtn();
    };
    this.updateThemeBtn();

    document.getElementById("study-all-btn").onclick = () => {
      this.studyAll = !this.studyAll;
      this.renderMain();
    };

    document.getElementById("menu-btn").onclick = () => {
      document.getElementById("sidebar").classList.toggle("open");
    };

    document.getElementById("search-input").addEventListener("input", (e) => {
      this.renderSearch(e.target.value.trim());
    });
  },

  updateThemeBtn() {
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    document.getElementById("theme-btn").textContent = cur === "dark" ? "Light Mode" : "Dark Mode";
  },

  renderSidebar() {
    const nav = document.getElementById("nav-list");
    let lastGroup = "";
    let html = "";
    for (const m of window.COURSE_MODULES) {
      if (m.group !== lastGroup) {
        html += `<div class="nav-group-label">${m.group}</div>`;
        lastGroup = m.group;
      }
      const active = !this.studyAll && this.currentId === m.id ? "active" : "";
      const done = this.completed.has(m.id) ? "completed" : "";
      html += `
        <button class="nav-item ${active} ${done}" type="button" onclick="window.COURSE_APP.selectModule('${m.id}', true)">
          <span class="nav-num">${this.completed.has(m.id) ? "✓" : m.num}</span>
          <span>${m.title}</span>
        </button>`;
    }
    nav.innerHTML = html;

    const total = window.COURSE_MODULES.length;
    const count = this.completed.size;
    const pct = Math.round((count / total) * 100);
    document.getElementById("progress-label").textContent = `${count} / ${total} Modules`;
    document.getElementById("progress-pct").textContent = `${pct}%`;
    document.getElementById("progress-fill").style.width = `${pct}%`;
  },

  selectModule(id, updateHash = true) {
    this.currentId = id;
    this.studyAll = false;
    if (updateHash && location.hash !== "#" + id) {
      history.pushState(null, "", "#" + id);
    }
    document.getElementById("sidebar").classList.remove("open");
    this.renderMain();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  toggleComplete(id) {
    if (this.completed.has(id)) this.completed.delete(id);
    else this.completed.add(id);
    try { localStorage.setItem("pus_course_done_v1", JSON.stringify([...this.completed])); } catch (_) {}
    this.renderSidebar();
    this.renderFooterButton();
  },

  renderFooterButton() {
    const btn = document.getElementById("mark-done-btn");
    if (!btn) return;
    const done = this.completed.has(this.currentId);
    btn.textContent = done ? "✓ Completed (Undo)" : "Mark Module Complete";
    btn.className = done ? "btn" : "btn btn-primary";
  },

  renderMain() {
    const view = document.getElementById("course-view");
    const studyBtn = document.getElementById("study-all-btn");
    studyBtn.textContent = this.studyAll ? "Single Module View" : "Full Course Scroll";

    if (this.studyAll) {
      document.getElementById("crumb").textContent = `Full Course Study Mode (All ${window.COURSE_MODULES.length} Modules)`;
      view.innerHTML = window.COURSE_MODULES.map(m => `<article id="${m.id}" style="margin-bottom:44px;">${m.render()}</article>`).join("");
    } else {
      const idx = window.COURSE_MODULES.findIndex(m => m.id === this.currentId);
      const m = window.COURSE_MODULES[idx];
      const prev = idx > 0 ? window.COURSE_MODULES[idx - 1] : null;
      const next = idx < window.COURSE_MODULES.length - 1 ? window.COURSE_MODULES[idx + 1] : null;
      document.getElementById("crumb").textContent = `${m.group} / ${m.num}. ${m.title}`;

      view.innerHTML = `
        ${m.render()}
        <div class="module-footer">
          <div>${prev ? `<button class="btn" type="button" onclick="window.COURSE_APP.selectModule('${prev.id}', true)">← ${prev.num}. ${prev.title}</button>` : ""}</div>
          <button id="mark-done-btn" class="btn btn-primary" type="button" onclick="window.COURSE_APP.toggleComplete('${m.id}')"></button>
          <div>${next ? `<button class="btn" type="button" onclick="window.COURSE_APP.selectModule('${next.id}', true)">${next.num}. ${next.title} →</button>` : ""}</div>
        </div>`;
      this.renderFooterButton();
    }

    this.renderSidebar();
    window.COURSE_SIMS.initAll();
  },

  renderSearch(query) {
    const box = document.getElementById("search-results");
    if (!query || query.length < 2) {
      box.innerHTML = "";
      return;
    }
    const q = query.toLowerCase();
    const hits = [];
    for (const item of this.index) {
      const pos = item.text.toLowerCase().indexOf(q);
      const titleHit = item.title.toLowerCase().includes(q);
      if (pos !== -1 || titleHit) {
        const start = Math.max(0, pos - 65);
        const end = Math.min(item.text.length, (pos === -1 ? 0 : pos) + 145);
        const snip = (pos === -1 ? item.subtitle : "..." + item.text.slice(start, end) + "...");
        hits.push({ ...item, snip });
      }
    }
    box.innerHTML = `
      <div class="search-banner">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <b>Search results for "<code>${query.replace(/</g, "&lt;")}</code>" (${hits.length} modules)</b>
          <button class="btn btn-sm" type="button" onclick="document.getElementById('search-input').value='';document.getElementById('search-results').innerHTML='';">Clear</button>
        </div>
        ${hits.length === 0 ? `<p style="margin:8px 0 0;font-size:13px;">No matches found. Try terms like <code>512</code>, <code>VMnet0</code>, <code>udelay</code>, <code>menuconfig</code>, <code>class_create</code>, or <code>nmcli</code>.</p>` :
          hits.map(h => `
            <div class="search-hit" onclick="window.COURSE_APP.selectModule('${h.id}', true)">
              <div style="font-weight:800;font-size:14px;color:var(--accent-strong);">${h.num}. ${h.title}</div>
              <div style="font-size:12.5px;color:var(--text-muted);margin-top:3px;">${h.snip.replace(/</g, "&lt;")}</div>
            </div>`).join("")}
      </div>`;
  },

  copyCode(btn) {
    const pre = btn.closest(".code-block").querySelector("pre");
    const txt = pre.textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => {
        btn.textContent = "Copied!";
        setTimeout(() => { btn.textContent = "Copy"; }, 1400);
      });
    } else {
      const ta = document.createElement("textarea");
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      btn.textContent = "Copied!";
      setTimeout(() => { btn.textContent = "Copy"; }, 1400);
    }
  }
};

document.addEventListener("DOMContentLoaded", () => window.COURSE_APP.init());
