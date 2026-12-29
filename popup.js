(function initPopup() {
  const {
    STORAGE_KEY,
    TARGET_URL_PATTERNS,
    COMPONENTS,
    THEMES,
    EFFECT_OPTIONS,
    SANTA_INTERVAL_OPTIONS,
    FIREWORK_INTERVAL_OPTIONS,
    SAKURA_INTERVAL_OPTIONS,
    WINTER_INTERVAL_OPTIONS,
    AUTUMN_INTERVAL_OPTIONS,
    createDefaultConfig,
    mergeConfig,
    getThemeComponentDefaults
  } = globalThis.SocchatBgCustomizer;
  const { getThemeSvgUri } = globalThis.SocchatThemesArt;

  const CONTENT_SCRIPTS = [
    "shared/themes-art.js",
    "shared/defaults.js",
    "effects.js",
    "content.js"
  ];

  const globalToggle = document.getElementById("globalToggle");
  const controlsWrap = document.getElementById("controlsWrap");
  const themeGrid = document.getElementById("themeGrid");
  const themeIntensityBox = document.getElementById("themeIntensityBox");
  const themeIntensity = document.getElementById("themeIntensity");
  const themeIntensityVal = document.getElementById("themeIntensityVal");
  const effectToggle = document.getElementById("effectToggle");
  const effectCard = document.getElementById("effectCard");
  const effectType = document.getElementById("effectType");
  const effectScopeGroup = document.getElementById("effectScopeGroup");
  const effectDensityGroup = document.getElementById("effectDensityGroup");
  const santaRow = document.getElementById("santaRow");
  const santaInterval = document.getElementById("santaInterval");
  const previewSantaBtn = document.getElementById("previewSantaBtn");
  const fireworkRow = document.getElementById("fireworkRow");
  const fireworkInterval = document.getElementById("fireworkInterval");
  const previewFireworkBtn = document.getElementById("previewFireworkBtn");
  const sakuraRow = document.getElementById("sakuraRow");
  const sakuraInterval = document.getElementById("sakuraInterval");
  const previewSakuraBtn = document.getElementById("previewSakuraBtn");
  const winterRow = document.getElementById("winterRow");
  const winterInterval = document.getElementById("winterInterval");
  const previewWinterBtn = document.getElementById("previewWinterBtn");
  const autumnRow = document.getElementById("autumnRow");
  const autumnInterval = document.getElementById("autumnInterval");
  const previewAutumnBtn = document.getElementById("previewAutumnBtn");
  const componentList = document.getElementById("componentList");
  const activeOverridesBadge = document.getElementById("activeOverridesBadge");
  const resetAllBtn = document.getElementById("resetAllBtn");
  const wallpaperBadge = document.getElementById("wallpaperBadge");
  const wallpaperSlot = document.getElementById("wallpaperSlot");
  const openPickerBtn = document.getElementById("openPickerBtn");
  const changeWallpaperBtn = document.getElementById("changeWallpaperBtn");
  const clearWallpaperBtn = document.getElementById("clearWallpaperBtn");
  const wallpaperPreview = document.getElementById("wallpaperPreview");
  const wallpaperOverlayRow = document.getElementById("wallpaperOverlayRow");
  const wallpaperOverlay = document.getElementById("wallpaperOverlay");
  const wallpaperOverlayVal = document.getElementById("wallpaperOverlayVal");
  const wallpaperStatus = document.getElementById("wallpaperStatus");
  const saveStatus = document.getElementById("saveStatus");

  let currentConfig = createDefaultConfig();
  let socchatMode =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  let saveTimer = null;
  let statusResetTimer = null;

  async function detectActiveSocchatMode() {
    if (!chrome.tabs || !chrome.tabs.query) return socchatMode;
    try {
      const tabs = await chrome.tabs.query({ url: TARGET_URL_PATTERNS });
      const activeTab = tabs.find((t) => t.active) || tabs[0];
      if (!activeTab || !activeTab.id) return socchatMode;
      const res = await chrome.tabs.sendMessage(activeTab.id, { type: "SOCCHAT_PING" });
      if (res && (res.mode === "dark" || res.mode === "light")) {
        socchatMode = res.mode;
      }
    } catch (_err) {
      // Fallback to OS color scheme
    }
    return socchatMode;
  }

  function showSavedFeedback(message) {
    saveStatus.textContent = message || "Đã áp dụng trực tiếp lên SocChat";
    saveStatus.classList.add("is-saved");
    clearTimeout(statusResetTimer);
    statusResetTimer = setTimeout(() => {
      saveStatus.textContent = "Chọn chủ đề để áp dụng ngay lên SocChat";
      saveStatus.classList.remove("is-saved");
    }, 1700);
  }

  // Push config directly to all open SocChat tabs (prod & test); auto-inject scripts if tab wasn't reloaded
  async function syncToOpenTabs(config) {
    if (!chrome.tabs || !chrome.tabs.query) return;
    let tabs = [];
    try {
      tabs = await chrome.tabs.query({ url: TARGET_URL_PATTERNS });
    } catch (_err) {
      return;
    }

    for (const tab of tabs) {
      if (!tab.id) continue;
      try {
        await chrome.tabs.sendMessage(tab.id, {
          type: "SOCCHAT_APPLY_CONFIG",
          config
        });
      } catch (_noListener) {
        // Tab was open before extension install/reload: inject content scripts automatically!
        if (chrome.scripting && chrome.scripting.executeScript) {
          try {
            await chrome.scripting.executeScript({
              target: { tabId: tab.id },
              files: CONTENT_SCRIPTS
            });
            await chrome.tabs.sendMessage(tab.id, {
              type: "SOCCHAT_APPLY_CONFIG",
              config
            });
          } catch (_injectErr) {
            // Ignore restricted/unloaded tabs
          }
        }
      }
    }
  }

  function persistConfig(immediate = false, feedbackMsg) {
    clearTimeout(saveTimer);
    const write = () => {
      chrome.storage.local.set({ [STORAGE_KEY]: currentConfig }, () => {
        if (chrome.runtime.lastError) {
          saveStatus.textContent = "Lỗi lưu: " + chrome.runtime.lastError.message;
          saveStatus.classList.remove("is-saved");
          return;
        }
        syncToOpenTabs(currentConfig);
        showSavedFeedback(feedbackMsg);
      });
    };
    if (immediate) {
      write();
    } else {
      saveTimer = setTimeout(write, 50);
    }
  }

  function setWallpaperMessage(text, isError = false) {
    wallpaperStatus.textContent = text;
    wallpaperStatus.classList.toggle("is-error", isError);
  }

  function updateOverridesBadge() {
    const count = COMPONENTS.filter((c) => currentConfig.components[c.key]?.enabled).length;
    activeOverridesBadge.textContent = count > 0 ? `${count} đang bật` : "Nâng cao";
  }

  function populateEffectOptions() {
    effectType.innerHTML = "";
    for (const opt of EFFECT_OPTIONS) {
      const el = document.createElement("option");
      el.value = opt.id;
      el.textContent = opt.label;
      effectType.appendChild(el);
    }

    santaInterval.innerHTML = "";
    for (const opt of SANTA_INTERVAL_OPTIONS) {
      const el = document.createElement("option");
      el.value = String(opt.value);
      el.textContent = opt.label;
      santaInterval.appendChild(el);
    }

    fireworkInterval.innerHTML = "";
    for (const opt of FIREWORK_INTERVAL_OPTIONS) {
      const el = document.createElement("option");
      el.value = String(opt.value);
      el.textContent = opt.label;
      fireworkInterval.appendChild(el);
    }

    sakuraInterval.innerHTML = "";
    for (const opt of SAKURA_INTERVAL_OPTIONS) {
      const el = document.createElement("option");
      el.value = String(opt.value);
      el.textContent = opt.label;
      sakuraInterval.appendChild(el);
    }

    winterInterval.innerHTML = "";
    for (const opt of WINTER_INTERVAL_OPTIONS) {
      const el = document.createElement("option");
      el.value = String(opt.value);
      el.textContent = opt.label;
      winterInterval.appendChild(el);
    }

    autumnInterval.innerHTML = "";
    for (const opt of AUTUMN_INTERVAL_OPTIONS) {
      const el = document.createElement("option");
      el.value = String(opt.value);
      el.textContent = opt.label;
      autumnInterval.appendChild(el);
    }
  }

  function renderThemeGrid() {
    themeGrid.innerHTML = "";
    for (const theme of THEMES) {
      const isSelected = currentConfig.activeThemeId === theme.id;

      const card = document.createElement("button");
      card.type = "button";
      card.className = "theme-card" + (isSelected ? " is-selected" : "");
      card.dataset.themeId = theme.id;

      const thumbWrap = document.createElement("div");
      thumbWrap.className = "theme-thumb-wrap";

      const img = document.createElement("img");
      img.className = "theme-thumb";
      img.src = getThemeSvgUri(theme.id, "thumb", "light", 0.92);
      img.alt = theme.name;

      const pill = document.createElement("span");
      pill.className = "theme-active-pill";
      pill.textContent = "Đang dùng";

      thumbWrap.appendChild(img);
      thumbWrap.appendChild(pill);

      const meta = document.createElement("div");
      meta.className = "theme-meta";

      const name = document.createElement("div");
      name.className = "theme-name";
      name.textContent = `${theme.badge} ${theme.name}`;

      const sub = document.createElement("div");
      sub.className = "theme-sub";
      sub.textContent = theme.subtitle;
      sub.title = theme.subtitle;

      meta.appendChild(name);
      meta.appendChild(sub);

      card.appendChild(thumbWrap);
      card.appendChild(meta);

      card.addEventListener("click", () => {
        currentConfig.enabled = true;
        currentConfig.activeThemeId = theme.id;
        // Clear stale manual overrides and prefill component pickers with the active theme's real palette
        const themeDefaults = getThemeComponentDefaults(theme.id, socchatMode);
        for (const comp of COMPONENTS) {
          currentConfig.components[comp.key] = {
            enabled: false,
            color: themeDefaults[comp.key].color,
            opacity: themeDefaults[comp.key].opacity
          };
        }
        currentConfig.wallpaper.enabled = false;
        currentConfig.wallpaper.url = "";

        renderState();
        persistConfig(true, `Đã áp dụng ${theme.badge} ${theme.name}`);
      });

      themeGrid.appendChild(card);
    }
  }

  function renderEffectControls() {
    effectToggle.checked = currentConfig.effect.enabled;
    effectCard.classList.toggle("is-muted", !currentConfig.effect.enabled);
    effectType.value = currentConfig.effect.type;

    for (const btn of effectScopeGroup.querySelectorAll(".seg-btn")) {
      btn.classList.toggle("is-active", btn.dataset.scope === currentConfig.effect.scope);
    }
    for (const btn of effectDensityGroup.querySelectorAll(".seg-btn")) {
      btn.classList.toggle("is-active", btn.dataset.density === currentConfig.effect.density);
    }
    const isXmas =
      currentConfig.activeThemeId === "christmas" || currentConfig.effect.type === "christmas";
    santaRow.classList.toggle("is-visible", isXmas && currentConfig.effect.enabled);
    santaInterval.value = String(currentConfig.effect.santaIntervalMinutes);

    const isTet =
      currentConfig.activeThemeId === "tet" || currentConfig.effect.type === "tet";
    fireworkRow.classList.toggle("is-visible", isTet && currentConfig.effect.enabled);
    fireworkInterval.value = String(currentConfig.effect.fireworkIntervalMinutes);

    const isSakura =
      currentConfig.activeThemeId === "sakura" || currentConfig.effect.type === "sakura";
    sakuraRow.classList.toggle("is-visible", isSakura && currentConfig.effect.enabled);
    sakuraInterval.value = String(currentConfig.effect.sakuraIntervalMinutes);

    const isWinter =
      currentConfig.activeThemeId === "winter" || currentConfig.effect.type === "snow";
    winterRow.classList.toggle("is-visible", isWinter && currentConfig.effect.enabled);
    winterInterval.value = String(currentConfig.effect.winterIntervalMinutes);

    const isAutumn =
      currentConfig.activeThemeId === "autumn" || currentConfig.effect.type === "autumn";
    autumnRow.classList.toggle("is-visible", isAutumn && currentConfig.effect.enabled);
    autumnInterval.value = String(currentConfig.effect.autumnIntervalMinutes);
  }

  function renderComponentRows() {
    componentList.innerHTML = "";
    const themeDefaults = getThemeComponentDefaults(currentConfig.activeThemeId, socchatMode);

    for (const comp of COMPONENTS) {
      const state = currentConfig.components[comp.key];
      const baseSpec = themeDefaults[comp.key] || {
        color: comp.defaultColor,
        opacity: comp.defaultOpacity
      };
      // When not manually overridden, display the active theme's real color & opacity
      const shownColor = state.enabled ? state.color : baseSpec.color;
      const shownOpacity = state.enabled ? state.opacity : baseSpec.opacity;

      const item = document.createElement("div");
      item.className = "comp-item" + (state.enabled ? " is-active" : "");
      item.dataset.key = comp.key;

      const top = document.createElement("div");
      top.className = "comp-top";

      const labelWrap = document.createElement("label");
      labelWrap.className = "comp-label-wrap";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = state.enabled;

      const title = document.createElement("span");
      title.className = "comp-title";
      title.textContent = comp.label;

      labelWrap.appendChild(checkbox);
      labelWrap.appendChild(title);

      const controls = document.createElement("div");
      controls.className = "comp-controls";

      const colorPicker = document.createElement("input");
      colorPicker.type = "color";
      colorPicker.className = "color-picker";
      colorPicker.value = shownColor;
      colorPicker.title = "Chọn màu nền";

      const hexInput = document.createElement("input");
      hexInput.type = "text";
      hexInput.className = "hex-input";
      hexInput.value = shownColor.toUpperCase();
      hexInput.maxLength = 7;
      hexInput.spellcheck = false;
      hexInput.setAttribute("aria-label", `Mã màu ${comp.label}`);

      const resetOne = document.createElement("button");
      resetOne.type = "button";
      resetOne.className = "reset-one";
      resetOne.title = "Khôi phục về màu của chủ đề hiện tại";
      resetOne.textContent = "↺";

      controls.appendChild(colorPicker);
      controls.appendChild(hexInput);
      controls.appendChild(resetOne);

      top.appendChild(labelWrap);
      top.appendChild(controls);

      const bottom = document.createElement("div");
      bottom.className = "comp-bottom";

      const desc = document.createElement("span");
      desc.className = "comp-desc";
      desc.textContent = comp.desc;
      desc.title = comp.desc;

      const opacityWrap = document.createElement("div");
      opacityWrap.className = "opacity-wrap";

      const opacityRange = document.createElement("input");
      opacityRange.type = "range";
      opacityRange.min = "10";
      opacityRange.max = "100";
      opacityRange.step = "5";
      opacityRange.value = String(shownOpacity);
      opacityRange.title = "Độ đậm màu nền";

      const opacityVal = document.createElement("span");
      opacityVal.className = "opacity-val";
      opacityVal.textContent = `${shownOpacity}%`;

      opacityWrap.appendChild(opacityRange);
      opacityWrap.appendChild(opacityVal);

      bottom.appendChild(desc);
      bottom.appendChild(opacityWrap);

      item.appendChild(top);
      item.appendChild(bottom);

      checkbox.addEventListener("change", () => {
        if (checkbox.checked && !state.enabled) {
          state.color = colorPicker.value.toLowerCase();
          state.opacity = Number(opacityRange.value);
        }
        state.enabled = checkbox.checked;
        item.classList.toggle("is-active", state.enabled);
        updateOverridesBadge();
        persistConfig(true);
      });

      colorPicker.addEventListener("input", () => {
        if (!state.enabled) {
          state.opacity = Number(opacityRange.value);
        }
        state.color = colorPicker.value.toLowerCase();
        state.enabled = true;
        checkbox.checked = true;
        hexInput.value = state.color.toUpperCase();
        item.classList.add("is-active");
        updateOverridesBadge();
        persistConfig(false);
      });

      hexInput.addEventListener("change", () => {
        const val = hexInput.value.trim();
        const normalized = val.startsWith("#") ? val : `#${val}`;
        if (/^#[0-9a-fA-F]{6}$/.test(normalized)) {
          if (!state.enabled) {
            state.opacity = Number(opacityRange.value);
          }
          state.color = normalized.toLowerCase();
          state.enabled = true;
          checkbox.checked = true;
          colorPicker.value = state.color;
          hexInput.value = state.color.toUpperCase();
          item.classList.add("is-active");
          updateOverridesBadge();
          persistConfig(true);
        } else {
          hexInput.value = (state.enabled ? state.color : baseSpec.color).toUpperCase();
        }
      });

      opacityRange.addEventListener("input", () => {
        if (!state.enabled) {
          state.color = colorPicker.value.toLowerCase();
        }
        state.opacity = Number(opacityRange.value);
        opacityVal.textContent = `${state.opacity}%`;
        if (!state.enabled) {
          state.enabled = true;
          checkbox.checked = true;
          item.classList.add("is-active");
          updateOverridesBadge();
        }
        persistConfig(false);
      });

      resetOne.addEventListener("click", () => {
        const latestBase =
          getThemeComponentDefaults(currentConfig.activeThemeId, socchatMode)[comp.key] || {
            color: comp.defaultColor,
            opacity: comp.defaultOpacity
          };
        state.enabled = false;
        state.color = latestBase.color;
        state.opacity = latestBase.opacity;
        checkbox.checked = false;
        colorPicker.value = state.color;
        hexInput.value = state.color.toUpperCase();
        opacityRange.value = String(state.opacity);
        opacityVal.textContent = `${state.opacity}%`;
        item.classList.remove("is-active");
        updateOverridesBadge();
        persistConfig(true);
      });

      componentList.appendChild(item);
    }

    updateOverridesBadge();
  }

  function renderWallpaperSlot() {
    const hasActiveWallpaper = Boolean(currentConfig.wallpaper.enabled && currentConfig.wallpaper.url);
    wallpaperSlot.classList.toggle("has-img", hasActiveWallpaper);
    wallpaperOverlayRow.classList.toggle("is-muted", !hasActiveWallpaper);
    wallpaperBadge.textContent = hasActiveWallpaper ? "Đang dùng" : "Tùy chọn";

    if (hasActiveWallpaper) {
      wallpaperPreview.src = currentConfig.wallpaper.url;
      setWallpaperMessage("");
    } else {
      wallpaperPreview.removeAttribute("src");
      setWallpaperMessage("");
    }

    wallpaperOverlay.value = String(currentConfig.wallpaper.overlay);
    wallpaperOverlayVal.textContent = `${currentConfig.wallpaper.overlay}%`;
  }

  function renderState() {
    globalToggle.checked = currentConfig.enabled;
    controlsWrap.classList.toggle("is-disabled", !currentConfig.enabled);

    renderThemeGrid();

    const hasTheme = Boolean(currentConfig.activeThemeId);
    themeIntensityBox.classList.toggle("is-muted", !hasTheme);
    themeIntensity.value = String(currentConfig.themeIntensity);
    themeIntensityVal.textContent = `${currentConfig.themeIntensity}%`;

    renderEffectControls();
    renderWallpaperSlot();
    renderComponentRows();
  }

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Không đọc được file ảnh"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("File không phải ảnh hợp lệ"));
        img.onload = () => {
          const maxDim = 1920;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
          resolve(dataUrl);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // Event bindings
  globalToggle.addEventListener("change", () => {
    currentConfig.enabled = globalToggle.checked;
    controlsWrap.classList.toggle("is-disabled", !currentConfig.enabled);
    persistConfig(true);
  });

  resetAllBtn.addEventListener("click", () => {
    currentConfig = createDefaultConfig();
    renderState();
    persistConfig(true, "Đã khôi phục giao diện mặc định SocChat");
  });

  themeIntensity.addEventListener("input", () => {
    const val = Number(themeIntensity.value);
    currentConfig.themeIntensity = val;
    themeIntensityVal.textContent = `${val}%`;
    persistConfig(false);
  });

  effectToggle.addEventListener("change", () => {
    currentConfig.effect.enabled = effectToggle.checked;
    effectCard.classList.toggle("is-muted", !currentConfig.effect.enabled);
    persistConfig(true);
  });

  effectType.addEventListener("change", () => {
    currentConfig.effect.type = effectType.value;
    if (effectType.value !== "none" && !currentConfig.effect.enabled) {
      currentConfig.effect.enabled = true;
      effectToggle.checked = true;
      effectCard.classList.remove("is-muted");
    }
    renderEffectControls();
    persistConfig(true);
  });

  effectScopeGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn || !btn.dataset.scope) return;
    currentConfig.effect.scope = btn.dataset.scope;
    renderEffectControls();
    persistConfig(true);
  });

  effectDensityGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn || !btn.dataset.density) return;
    currentConfig.effect.density = btn.dataset.density;
    renderEffectControls();
    persistConfig(true);
  });

  santaInterval.addEventListener("change", () => {
    currentConfig.effect.santaIntervalMinutes = Number(santaInterval.value);
    persistConfig(true);
  });

  fireworkInterval.addEventListener("change", () => {
    currentConfig.effect.fireworkIntervalMinutes = Number(fireworkInterval.value);
    persistConfig(true);
  });

  sakuraInterval.addEventListener("change", () => {
    currentConfig.effect.sakuraIntervalMinutes = Number(sakuraInterval.value);
    persistConfig(true);
  });

  winterInterval.addEventListener("change", () => {
    currentConfig.effect.winterIntervalMinutes = Number(winterInterval.value);
    persistConfig(true);
  });

  autumnInterval.addEventListener("change", () => {
    currentConfig.effect.autumnIntervalMinutes = Number(autumnInterval.value);
    persistConfig(true);
  });

  previewSantaBtn.addEventListener("click", async () => {
    if (!chrome.tabs || !chrome.tabs.query) return;
    await syncToOpenTabs(currentConfig);
    try {
      const tabs = await chrome.tabs.query({ url: TARGET_URL_PATTERNS });
      for (const tab of tabs) {
        if (tab.id) {
          chrome.tabs.sendMessage(tab.id, { type: "SOCCHAT_TRIGGER_SANTA" }).catch(() => {});
        }
      }
      showSavedFeedback("🎅 Ông già Noel đang bay qua và thả quà!");
    } catch (_err) {
      // ignore
    }
  });

  previewFireworkBtn.addEventListener("click", async () => {
    if (!chrome.tabs || !chrome.tabs.query) return;
    await syncToOpenTabs(currentConfig);
    try {
      const tabs = await chrome.tabs.query({ url: TARGET_URL_PATTERNS });
      for (const tab of tabs) {
        if (tab.id) {
          chrome.tabs.sendMessage(tab.id, { type: "SOCCHAT_TRIGGER_FIREWORKS" }).catch(() => {});
        }
      }
      showSavedFeedback("🎆 Pháo hoa Tết đang bắn lên màn hình!");
    } catch (_err) {
      // ignore
    }
  });

  previewSakuraBtn.addEventListener("click", async () => {
    if (!chrome.tabs || !chrome.tabs.query) return;
    await syncToOpenTabs(currentConfig);
    try {
      const tabs = await chrome.tabs.query({ url: TARGET_URL_PATTERNS });
      for (const tab of tabs) {
        if (tab.id) {
          chrome.tabs.sendMessage(tab.id, { type: "SOCCHAT_TRIGGER_SAKURA" }).catch(() => {});
        }
      }
      showSavedFeedback("🌸 Gió hoa anh đào & bướm xuân đang bay qua!");
    } catch (_err) {
      // ignore
    }
  });

  previewWinterBtn.addEventListener("click", async () => {
    if (!chrome.tabs || !chrome.tabs.query) return;
    await syncToOpenTabs(currentConfig);
    try {
      const tabs = await chrome.tabs.query({ url: TARGET_URL_PATTERNS });
      for (const tab of tabs) {
        if (tab.id) {
          chrome.tabs.sendMessage(tab.id, { type: "SOCCHAT_TRIGGER_WINTER" }).catch(() => {});
        }
      }
      showSavedFeedback("❄️ Cực quang & cơn tuyết pha lê đang xuất hiện!");
    } catch (_err) {
      // ignore
    }
  });

  previewAutumnBtn.addEventListener("click", async () => {
    if (!chrome.tabs || !chrome.tabs.query) return;
    await syncToOpenTabs(currentConfig);
    try {
      const tabs = await chrome.tabs.query({ url: TARGET_URL_PATTERNS });
      for (const tab of tabs) {
        if (tab.id) {
          chrome.tabs.sendMessage(tab.id, { type: "SOCCHAT_TRIGGER_AUTUMN" }).catch(() => {});
        }
      }
      showSavedFeedback("🍁 Gió lá thu & đàn chim di cư đang bay qua!");
    } catch (_err) {
      // ignore
    }
  });

  function openImagePickerWindow() {
    if (chrome.windows && chrome.windows.create) {
      chrome.windows.create({
        url: chrome.runtime.getURL("picker.html"),
        type: "popup",
        width: 450,
        height: 410
      });
    } else if (chrome.tabs && chrome.tabs.create) {
      chrome.tabs.create({ url: chrome.runtime.getURL("picker.html") });
    }
  }

  openPickerBtn.addEventListener("click", openImagePickerWindow);
  changeWallpaperBtn.addEventListener("click", openImagePickerWindow);

  // Also support direct Ctrl+V pasting an image right inside the popup
  window.addEventListener("paste", async (e) => {
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (const item of items) {
      if (item.type && item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (!file) return;
        setWallpaperMessage("Đang xử lý ảnh dán...");
        try {
          const dataUrl = await compressImageFile(file);
          currentConfig.enabled = true;
          currentConfig.wallpaper.url = dataUrl;
          currentConfig.wallpaper.enabled = true;
          renderState();
          persistConfig(true, "Đã áp dụng ảnh nền cho khung chat");
        } catch (err) {
          setWallpaperMessage(err.message || "Lỗi xử lý ảnh", true);
        }
        return;
      }
    }
  });

  clearWallpaperBtn.addEventListener("click", () => {
    currentConfig.wallpaper.url = "";
    currentConfig.wallpaper.enabled = false;
    renderState();
    persistConfig(true, "Đã xóa ảnh nền khung chat riêng");
  });

  wallpaperOverlay.addEventListener("input", () => {
    const val = Number(wallpaperOverlay.value);
    currentConfig.wallpaper.overlay = val;
    wallpaperOverlayVal.textContent = `${val}%`;
    persistConfig(false);
  });

  // Live sync wallpaper thumbnail if user selects/clears an image in picker.html
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") return;
    if (!Object.prototype.hasOwnProperty.call(changes, STORAGE_KEY)) return;
    const next = mergeConfig(changes[STORAGE_KEY].newValue);
    if (
      next.wallpaper.url !== currentConfig.wallpaper.url ||
      next.wallpaper.enabled !== currentConfig.wallpaper.enabled
    ) {
      currentConfig.wallpaper = next.wallpaper;
      renderWallpaperSlot();
    }
  });

  // Initialize
  populateEffectOptions();
  detectActiveSocchatMode().finally(() => {
    chrome.storage.local.get([STORAGE_KEY], (result) => {
      currentConfig = mergeConfig(result[STORAGE_KEY]);
      renderState();
    });
  });
})();
