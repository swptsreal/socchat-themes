(function initPicker() {
  const { STORAGE_KEY, TARGET_URL_PATTERNS, mergeConfig } = globalThis.SocchatBgCustomizer;
  const CONTENT_SCRIPTS = [
    "shared/themes-art.js",
    "shared/defaults.js",
    "effects.js",
    "content.js"
  ];

  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("fileInput");
  const previewWrap = document.getElementById("previewWrap");
  const previewImg = document.getElementById("previewImg");
  const statusEl = document.getElementById("status");
  const clearBtn = document.getElementById("clearBtn");
  const closeBtn = document.getElementById("closeBtn");

  function setStatus(msg, isError = false) {
    statusEl.textContent = msg;
    statusEl.classList.toggle("is-error", isError);
  }

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Không đọc được file ảnh"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("File không phải định dạng ảnh hợp lệ"));
        img.onload = () => {
          const maxDim = 1600;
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
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function pushToSocchatTabs(config) {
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
        await chrome.tabs.sendMessage(tab.id, { type: "SOCCHAT_APPLY_CONFIG", config });
      } catch (_noListener) {
        if (chrome.scripting && chrome.scripting.executeScript) {
          try {
            await chrome.scripting.executeScript({
              target: { tabId: tab.id },
              files: CONTENT_SCRIPTS
            });
            await chrome.tabs.sendMessage(tab.id, { type: "SOCCHAT_APPLY_CONFIG", config });
          } catch (_e) {
            // ignore
          }
        }
      }
    }
  }

  async function saveWallpaperDataUrl(dataUrl, label) {
    chrome.storage.local.get([STORAGE_KEY], (result) => {
      const config = mergeConfig(result[STORAGE_KEY]);
      config.enabled = true;
      config.wallpaper.url = dataUrl;
      config.wallpaper.enabled = Boolean(dataUrl);
      chrome.storage.local.set({ [STORAGE_KEY]: config }, async () => {
        if (chrome.runtime.lastError) {
          setStatus("Lỗi lưu ảnh: " + chrome.runtime.lastError.message, true);
          return;
        }
        await pushToSocchatTabs(config);
        if (dataUrl) {
          previewImg.src = dataUrl;
          previewWrap.classList.add("has-img");
          setStatus(`Đã áp dụng ảnh nền (${label}) lên SocChat!`);
        } else {
          previewImg.removeAttribute("src");
          previewWrap.classList.remove("has-img");
          setStatus("Đã xóa ảnh nền riêng.");
        }
      });
    });
  }

  async function handleFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      setStatus("Vui lòng chọn tệp hình ảnh (PNG, JPG, WebP...)", true);
      return;
    }
    setStatus("Đang xử lý và nén ảnh...");
    try {
      const dataUrl = await compressImageFile(file);
      await saveWallpaperDataUrl(dataUrl, file.name || "ảnh dán");
    } catch (err) {
      setStatus(err.message || "Không thể xử lý ảnh", true);
    }
  }

  dropzone.addEventListener("click", () => fileInput.click());
  dropzone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInput.click();
    }
  });

  fileInput.addEventListener("change", () => {
    const file = fileInput.files && fileInput.files[0];
    if (file) handleFile(file);
    fileInput.value = "";
  });

  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("is-drag");
  });
  dropzone.addEventListener("dragleave", () => dropzone.classList.remove("is-drag"));
  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("is-drag");
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleFile(file);
  });

  window.addEventListener("paste", (e) => {
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (const item of items) {
      if (item.type && item.type.startsWith("image/")) {
        handleFile(item.getAsFile());
        return;
      }
    }
  });

  clearBtn.addEventListener("click", () => saveWallpaperDataUrl("", ""));
  closeBtn.addEventListener("click", () => window.close());

  // Load existing preview if active
  chrome.storage.local.get([STORAGE_KEY], (result) => {
    const config = mergeConfig(result[STORAGE_KEY]);
    if (config.wallpaper.enabled && config.wallpaper.url) {
      previewImg.src = config.wallpaper.url;
      previewWrap.classList.add("has-img");
    }
  });
})();
