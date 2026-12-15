/* Main Application Controller for R4 Acoustics Lab */
(function () {
  const modules = window.R4_I18N.modules;
  const uiText = window.R4_I18N.ui;

  const state = {
    activeIdx: 0,
    lang: "dual", // 'en' | 'dual' | 'ml'
    paused: false,
    audioOn: false,
    studioMode: false,
    sidebarCollapsed: window.innerWidth <= 900
  };

  let activeSim = null;
  let lastTime = performance.now();

  const appShell = document.getElementById("app");
  const navEl = document.getElementById("module-nav");
  const headerEl = document.getElementById("module-header");
  const simContainer = document.getElementById("sim-container");
  const badgeEl = document.getElementById("module-badge");
  const crumbEl = document.getElementById("module-crumb");
  const prevBtn = document.getElementById("prev-module");
  const nextBtn = document.getElementById("next-module");
  const audioBtn = document.getElementById("audio-toggle");
  const audioLabel = document.getElementById("audio-label");
  const audioIconOff = document.getElementById("audio-icon-off");
  const audioIconOn = document.getElementById("audio-icon-on");
  const volSlider = document.getElementById("master-volume");
  const stageBtn = document.getElementById("stage-toggle");
  const sidebarToggleBtn = document.getElementById("sidebar-toggle");

  function t(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[state.lang] || obj.en || "";
  }

  function renderNav() {
    navEl.innerHTML = modules
      .map(
        (m, idx) => `
      <button class="nav-item ${idx === state.activeIdx ? "active" : ""}" data-idx="${idx}">
        <span class="nav-num">${m.num}</span>
        <span class="nav-labels">
          <span class="nav-title">${t(m.navTitle)}</span>
          <span class="nav-sub">${t(m.navSub)}</span>
        </span>
      </button>
    `
      )
      .join("");

    navEl.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectModule(Number(btn.dataset.idx));
        if (window.innerWidth <= 900) {
          state.sidebarCollapsed = true;
          appShell.classList.add("sidebar-collapsed");
        }
      });
    });
  }

  function renderHeaderAndNotes() {
    const m = modules[state.activeIdx];
    badgeEl.textContent = `${m.num} / 08`;
    crumbEl.textContent = t(m.navTitle);
    prevBtn.disabled = state.activeIdx === 0;
    nextBtn.disabled = state.activeIdx === modules.length - 1;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (uiText[key]) el.textContent = t(uiText[key]);
    });

    const mlLineHtml =
      state.lang === "dual" && m.mlLine
        ? `<p class="header-ml-line">${m.mlLine}</p>`
        : "";

    headerEl.innerHTML = `
      <div class="header-title-group">
        <span class="header-kicker">${t(m.kicker)}</span>
        <h1 class="header-title">${t(m.title)}</h1>
        <p class="header-subtitle">${t(m.subtitle)}</p>
        ${mlLineHtml}
      </div>
      <div class="header-actions">
        <button class="pill-btn" id="pause-anim-btn">${state.paused ? "▶ Resume Anim" : "⏸ Pause Anim"}</button>
      </div>
    `;

    headerEl.querySelector("#pause-anim-btn").addEventListener("click", () => {
      togglePause();
    });

    const notesEl = document.getElementById("module-notes");
    if (notesEl) {
      notesEl.innerHTML = m.notes
        .map(
          (n) => `
        <div class="note-card ${n.type || ""}">
          <div class="note-title">${t(n.title)}</div>
          <div class="note-body">${t(n.body)}</div>
        </div>
      `
        )
        .join("");
    }
  }

  function togglePause() {
    state.paused = !state.paused;
    const btn = document.getElementById("pause-anim-btn");
    if (btn) btn.textContent = state.paused ? "▶ Resume Anim" : "⏸ Pause Anim";
  }

  function updateAudioUI() {
    audioBtn.classList.toggle("active", state.audioOn);
    audioIconOff.classList.toggle("hidden", state.audioOn);
    audioIconOn.classList.toggle("hidden", !state.audioOn);
    audioLabel.textContent = state.audioOn ? t(uiText.audioOn) : t(uiText.audioOff);
  }

  function setAudioOn(flag) {
    state.audioOn = !!flag;
    window.R4_AUDIO.setEnabled(state.audioOn);
    updateAudioUI();
  }

  const appApi = {
    ensureAudioOn() {
      if (!state.audioOn) {
        setAudioOn(true);
      }
    }
  };

  function selectModule(idx) {
    const safeIdx = Math.max(0, Math.min(modules.length - 1, idx));
    if (activeSim && typeof activeSim.destroy === "function") {
      activeSim.destroy();
    }
    window.R4_AUDIO.setSourceMode("off");

    state.activeIdx = safeIdx;
    const m = modules[safeIdx];
    history.replaceState(null, "", "#" + m.id);

    renderNav();
    simContainer.innerHTML = `<div id="sim-mount"></div><div id="module-notes" class="notes-strip"></div>`;
    renderHeaderAndNotes();

    const mountEl = document.getElementById("sim-mount");
    mountEl.style.display = "flex";
    mountEl.style.flexDirection = "column";
    mountEl.style.gap = "14px";

    const simFactory = window.R4_SIMS[m.id];
    activeSim = simFactory ? simFactory(mountEl, appApi) : null;
  }

  // Event Listeners
  prevBtn.addEventListener("click", () => selectModule(state.activeIdx - 1));
  nextBtn.addEventListener("click", () => selectModule(state.activeIdx + 1));

  document.querySelectorAll(".lang-switch .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".lang-switch .seg-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.lang = btn.dataset.lang;
      renderNav();
      renderHeaderAndNotes();
      updateAudioUI();
    });
  });

  audioBtn.addEventListener("click", () => setAudioOn(!state.audioOn));
  volSlider.addEventListener("input", () => {
    window.R4_AUDIO.setMasterVolume(Number(volSlider.value) / 100);
  });

  stageBtn.addEventListener("click", () => {
    state.studioMode = !state.studioMode;
    appShell.classList.toggle("studio-mode", state.studioMode);
    stageBtn.classList.toggle("active", state.studioMode);
  });

  sidebarToggleBtn.addEventListener("click", () => {
    state.sidebarCollapsed = !state.sidebarCollapsed;
    appShell.classList.toggle("sidebar-collapsed", state.sidebarCollapsed);
  });

  const backdropEl = document.getElementById("sidebar-backdrop");
  if (backdropEl) {
    backdropEl.addEventListener("click", () => {
      state.sidebarCollapsed = true;
      appShell.classList.add("sidebar-collapsed");
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
    if (e.key === "ArrowRight") {
      selectModule(state.activeIdx + 1);
    } else if (e.key === "ArrowLeft") {
      selectModule(state.activeIdx - 1);
    } else if (e.key === " ") {
      e.preventDefault();
      togglePause();
    } else if (e.key.toLowerCase() === "m") {
      setAudioOn(!state.audioOn);
    } else if (e.key.toLowerCase() === "f") {
      stageBtn.click();
    } else if (e.key.toLowerCase() === "b") {
      sidebarToggleBtn.click();
    }
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (activeSim && typeof activeSim.update === "function") {
      activeSim.update(dt, state.paused);
    }
    requestAnimationFrame(frame);
  }

  // Initialize from URL hash if present
  const hashId = window.location.hash.replace("#", "");
  const startIdx = modules.findIndex((m) => m.id === hashId);
  appShell.classList.toggle("sidebar-collapsed", state.sidebarCollapsed);
  // Set initial dual button active
  document.querySelectorAll(".lang-switch .seg-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.lang === state.lang);
  });
  updateAudioUI();
  selectModule(startIdx >= 0 ? startIdx : 0);
  requestAnimationFrame(frame);
})();
