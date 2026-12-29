(function initSocchatDefaults(globalScope) {
  const STORAGE_KEY = "socchatBgConfig";
  const TARGET_URL_PATTERNS = [
    "https://socchat.vn/*",
    "https://socchat.vnpaytest.vn/*"
  ];

  const COMPONENTS = [
    {
      key: "pageBg",
      label: "Khung ngoài (App Canvas)",
      desc: "Nền tổng thể bao quanh toàn bộ giao diện",
      defaultColor: "#f1f5f9",
      defaultOpacity: 100
    },
    {
      key: "headerBg",
      label: "Thanh trên cùng (Top Header)",
      desc: "Thanh logo, tìm kiếm và tài khoản phía trên",
      defaultColor: "#ffffff",
      defaultOpacity: 85
    },
    {
      key: "searchBg",
      label: "Ô tìm kiếm",
      desc: "Thanh tìm kiếm tin nhắn, người dùng, kênh chat",
      defaultColor: "#ffffff",
      defaultOpacity: 85
    },
    {
      key: "sidebarBg",
      label: "Thanh điều hướng trái (Sidebar)",
      desc: "Danh sách Trang chủ, Nhóm, Cá nhân bên trái",
      defaultColor: "#ffffff",
      defaultOpacity: 92
    },
    {
      key: "sidebarActiveBg",
      label: "Mục đang chọn ở Sidebar",
      desc: "Nền cuộc trò chuyện / tab đang được chọn",
      defaultColor: "#3b82f6",
      defaultOpacity: 22
    },
    {
      key: "chatBg",
      label: "Khu vực chat chính",
      desc: "Nền chính của khung hiển thị tin nhắn",
      defaultColor: "#ffffff",
      defaultOpacity: 100
    },
    {
      key: "chatHeaderBg",
      label: "Tiêu đề cuộc trò chuyện",
      desc: "Thanh tên nhóm / người chat phía trên khung chat",
      defaultColor: "#ffffff",
      defaultOpacity: 85
    },
    {
      key: "pinnedBg",
      label: "Thanh tin nhắn đã ghim",
      desc: "Khung hiển thị tin nhắn ghim dưới tiêu đề chat",
      defaultColor: "#f8fafc",
      defaultOpacity: 88
    },
    {
      key: "incomingBubbleBg",
      label: "Bong bóng tin nhắn đến",
      desc: "Nền tin nhắn của người khác gửi tới",
      defaultColor: "#e5e7eb",
      defaultOpacity: 95
    },
    {
      key: "outgoingBubbleBg",
      label: "Bong bóng tin nhắn gửi đi",
      desc: "Nền tin nhắn do bạn gửi đi",
      defaultColor: "#3d75fa",
      defaultOpacity: 36
    },
    {
      key: "composerBg",
      label: "Khung nhập tin nhắn",
      desc: "Ô soạn tin nhắn phía dưới khung chat",
      defaultColor: "#ffffff",
      defaultOpacity: 90
    },
    {
      key: "rightPanelBg",
      label: "Bảng thông tin / Thread phải",
      desc: "Panel chi tiết nhóm, thành viên hoặc chuỗi tin nhắn",
      defaultColor: "#ffffff",
      defaultOpacity: 92
    }
  ];

  const EFFECT_OPTIONS = [
    { id: "auto", label: "Theo chủ đề đang chọn" },
    { id: "christmas", label: "Tuyết & Sao Giáng Sinh" },
    { id: "snow", label: "Cực quang & Tuyết Mùa Đông" },
    { id: "tet", label: "Hoa đào, Hoa mai & Pháo hoa Tết" },
    { id: "sakura", label: "Gió hoa Anh Đào & Bướm xuân" },
    { id: "autumn", label: "Gió lá thu & Đàn chim di cư" },
    { id: "none", label: "Tắt hiệu ứng" }
  ];

  const SCHEDULE_INTERVAL_OPTIONS = [
    { value: 1, label: "Mỗi 1 phút" },
    { value: 3, label: "Mỗi 3 phút" },
    { value: 5, label: "Mỗi 5 phút" },
    { value: 10, label: "Mỗi 10 phút" },
    { value: 15, label: "Mỗi 15 phút" },
    { value: 30, label: "Mỗi 30 phút" },
    { value: 0, label: "Tắt tự động" }
  ];
  const SANTA_INTERVAL_OPTIONS = SCHEDULE_INTERVAL_OPTIONS;
  const FIREWORK_INTERVAL_OPTIONS = SCHEDULE_INTERVAL_OPTIONS;
  const SAKURA_INTERVAL_OPTIONS = SCHEDULE_INTERVAL_OPTIONS;
  const WINTER_INTERVAL_OPTIONS = SCHEDULE_INTERVAL_OPTIONS;
  const AUTUMN_INTERVAL_OPTIONS = SCHEDULE_INTERVAL_OPTIONS;

  // 5 Gentle 2D Artistic Theme Packs (full Light + Dark support across 17 SocChat UI components)
  const THEMES = [
    {
      id: "christmas",
      name: "Giáng Sinh",
      badge: "🎄",
      subtitle: "Trắng tuyết, nhà xanh, cây thông & quà đỏ 2D",
      defaultEffect: "christmas",
      palette: {
        light: {
          canvasBg: "#eaf3fa",
          chatBg: "#f9fcff",
          panelBg: "#f4f9fd",
          headerBg: "rgba(244, 249, 253, 0.82)",
          searchBg: "rgba(255, 255, 255, 0.90)",
          railBg: "rgba(234, 243, 250, 0.48)",
          railBtnBg: "rgba(255, 255, 255, 0.78)",
          railActiveBg: "#2f7d57",
          sidebarStickyBg: "rgba(244, 249, 253, 0.88)",
          sidebarHoverBg: "rgba(47, 125, 87, 0.08)",
          sidebarActiveBg: "rgba(47, 125, 87, 0.15)",
          chatHeaderBg: "rgba(249, 252, 255, 0.82)",
          pinnedBg: "rgba(235, 245, 253, 0.90)",
          pinCountBg: "rgba(255, 255, 255, 0.90)",
          dayPillBg: "rgba(218, 235, 248, 0.90)",
          unreadPillBg: "rgba(214, 69, 65, 0.16)",
          incomingBubbleBg: "rgba(232, 240, 246, 0.94)",
          outgoingBubbleBg: "rgba(212, 237, 224, 0.94)",
          composerBg: "rgba(255, 255, 255, 0.92)",
          primaryBtn: "#2f7d57",
          modalBg: "#ffffff",
          border: "rgba(134, 181, 220, 0.30)"
        },
        dark: {
          canvasBg: "#12212f",
          chatBg: "#0f1a24",
          panelBg: "#12202c",
          headerBg: "rgba(18, 33, 47, 0.78)",
          searchBg: "rgba(26, 44, 62, 0.82)",
          railBg: "rgba(15, 26, 36, 0.48)",
          railBtnBg: "rgba(33, 55, 76, 0.62)",
          railActiveBg: "#388e63",
          sidebarStickyBg: "rgba(18, 32, 44, 0.88)",
          sidebarHoverBg: "rgba(63, 150, 107, 0.16)",
          sidebarActiveBg: "rgba(63, 150, 107, 0.28)",
          chatHeaderBg: "rgba(15, 26, 36, 0.78)",
          pinnedBg: "rgba(22, 39, 55, 0.88)",
          pinCountBg: "rgba(31, 52, 72, 0.90)",
          dayPillBg: "rgba(28, 47, 66, 0.90)",
          unreadPillBg: "rgba(223, 90, 85, 0.28)",
          incomingBubbleBg: "rgba(24, 41, 58, 0.92)",
          outgoingBubbleBg: "rgba(42, 102, 74, 0.68)",
          composerBg: "rgba(21, 36, 51, 0.90)",
          primaryBtn: "#388e63",
          modalBg: "#152534",
          border: "rgba(124, 177, 222, 0.22)"
        }
      }
    },
    {
      id: "winter",
      name: "Mùa Đông",
      badge: "❄️",
      subtitle: "Núi tuyết, nai Bắc Cực, nhà gỗ & cực quang 2D",
      defaultEffect: "snow",
      palette: {
        light: {
          canvasBg: "#e6eff7",
          chatBg: "#f7fafd",
          panelBg: "#eff5fb",
          headerBg: "rgba(230, 239, 247, 0.86)",
          searchBg: "rgba(255, 255, 255, 0.90)",
          railBg: "rgba(230, 239, 247, 0.65)",
          railBtnBg: "rgba(255, 255, 255, 0.84)",
          railActiveBg: "#4a7fa8",
          sidebarStickyBg: "rgba(235, 243, 250, 0.92)",
          sidebarHoverBg: "rgba(74, 127, 168, 0.09)",
          sidebarActiveBg: "rgba(74, 127, 168, 0.17)",
          chatHeaderBg: "rgba(241, 247, 252, 0.88)",
          pinnedBg: "rgba(232, 242, 250, 0.92)",
          pinCountBg: "rgba(255, 255, 255, 0.90)",
          dayPillBg: "rgba(218, 232, 244, 0.92)",
          unreadPillBg: "rgba(74, 127, 168, 0.18)",
          incomingBubbleBg: "rgba(232, 239, 246, 0.94)",
          outgoingBubbleBg: "rgba(208, 229, 246, 0.95)",
          composerBg: "rgba(255, 255, 255, 0.94)",
          primaryBtn: "#4a7fa8",
          modalBg: "#f7fafd",
          border: "rgba(134, 180, 217, 0.30)"
        },
        dark: {
          canvasBg: "#14212e",
          chatBg: "#0d1722",
          panelBg: "#121e2a",
          headerBg: "rgba(20, 33, 46, 0.84)",
          searchBg: "rgba(28, 46, 65, 0.82)",
          railBg: "rgba(18, 30, 42, 0.65)",
          railBtnBg: "rgba(34, 54, 75, 0.62)",
          railActiveBg: "#4c88b8",
          sidebarStickyBg: "rgba(19, 31, 44, 0.92)",
          sidebarHoverBg: "rgba(125, 180, 220, 0.14)",
          sidebarActiveBg: "rgba(84, 148, 196, 0.28)",
          chatHeaderBg: "rgba(17, 28, 40, 0.84)",
          pinnedBg: "rgba(23, 39, 55, 0.90)",
          pinCountBg: "rgba(31, 51, 71, 0.90)",
          dayPillBg: "rgba(28, 46, 64, 0.90)",
          unreadPillBg: "rgba(84, 196, 178, 0.24)",
          incomingBubbleBg: "rgba(24, 40, 56, 0.93)",
          outgoingBubbleBg: "rgba(43, 86, 122, 0.64)",
          composerBg: "rgba(21, 35, 50, 0.90)",
          primaryBtn: "#5a96c4",
          modalBg: "#152433",
          border: "rgba(140, 190, 226, 0.20)"
        }
      }
    },
    {
      id: "tet",
      name: "Tết Âm Lịch",
      badge: "🧧",
      subtitle: "Hoa mai, bánh chưng, câu đối, tràng pháo & pháo hoa",
      defaultEffect: "tet",
      palette: {
        light: {
          canvasBg: "#f7ece0",
          chatBg: "#fdf7f0",
          panelBg: "#fbf3ea",
          headerBg: "rgba(247, 236, 224, 0.84)",
          searchBg: "rgba(255, 255, 255, 0.88)",
          railBg: "rgba(247, 236, 224, 0.48)",
          railBtnBg: "rgba(255, 255, 255, 0.78)",
          railActiveBg: "#cc4238",
          sidebarStickyBg: "rgba(251, 243, 234, 0.90)",
          sidebarHoverBg: "rgba(204, 66, 56, 0.08)",
          sidebarActiveBg: "rgba(204, 66, 56, 0.14)",
          chatHeaderBg: "rgba(253, 247, 240, 0.84)",
          pinnedBg: "rgba(252, 240, 222, 0.90)",
          pinCountBg: "rgba(255, 255, 255, 0.88)",
          dayPillBg: "rgba(240, 224, 206, 0.88)",
          unreadPillBg: "rgba(204, 66, 56, 0.16)",
          incomingBubbleBg: "rgba(244, 234, 222, 0.94)",
          outgoingBubbleBg: "rgba(250, 224, 196, 0.95)",
          composerBg: "rgba(255, 253, 249, 0.92)",
          primaryBtn: "#cc4238",
          modalBg: "#fdf9f4",
          border: "rgba(224, 168, 50, 0.30)"
        },
        dark: {
          canvasBg: "#261518",
          chatBg: "#1f1113",
          panelBg: "#221316",
          headerBg: "rgba(38, 21, 24, 0.78)",
          searchBg: "rgba(56, 30, 34, 0.80)",
          railBg: "rgba(31, 17, 19, 0.48)",
          railBtnBg: "rgba(62, 34, 38, 0.60)",
          railActiveBg: "#d6544a",
          sidebarStickyBg: "rgba(34, 19, 22, 0.88)",
          sidebarHoverBg: "rgba(234, 185, 80, 0.14)",
          sidebarActiveBg: "rgba(214, 84, 74, 0.30)",
          chatHeaderBg: "rgba(31, 17, 19, 0.78)",
          pinnedBg: "rgba(48, 25, 28, 0.88)",
          pinCountBg: "rgba(62, 33, 37, 0.90)",
          dayPillBg: "rgba(54, 29, 32, 0.88)",
          unreadPillBg: "rgba(234, 185, 80, 0.24)",
          incomingBubbleBg: "rgba(46, 25, 28, 0.92)",
          outgoingBubbleBg: "rgba(136, 54, 42, 0.68)",
          composerBg: "rgba(41, 22, 25, 0.88)",
          primaryBtn: "#d6544a",
          modalBg: "#271619",
          border: "rgba(234, 185, 80, 0.24)"
        }
      }
    },
    {
      id: "sakura",
      name: "Xuân Hoa Anh Đào",
      badge: "🌸",
      subtitle: "Núi Phú Sĩ, Torii, chuông gió & bướm xuân 2D",
      defaultEffect: "sakura",
      palette: {
        light: {
          canvasBg: "#f5ecf0",
          chatBg: "#fdfbfc",
          panelBg: "#faf3f6",
          headerBg: "rgba(245, 236, 240, 0.86)",
          searchBg: "rgba(255, 253, 254, 0.90)",
          railBg: "rgba(245, 236, 240, 0.65)",
          railBtnBg: "rgba(255, 252, 253, 0.84)",
          railActiveBg: "#c46b8d",
          sidebarStickyBg: "rgba(248, 240, 244, 0.92)",
          sidebarHoverBg: "rgba(196, 107, 141, 0.09)",
          sidebarActiveBg: "rgba(196, 107, 141, 0.16)",
          chatHeaderBg: "rgba(250, 243, 246, 0.88)",
          pinnedBg: "rgba(247, 238, 242, 0.92)",
          pinCountBg: "rgba(255, 255, 255, 0.90)",
          dayPillBg: "rgba(240, 228, 234, 0.92)",
          unreadPillBg: "rgba(196, 107, 141, 0.16)",
          incomingBubbleBg: "rgba(241, 234, 239, 0.94)",
          outgoingBubbleBg: "rgba(245, 221, 233, 0.95)",
          composerBg: "rgba(255, 254, 254, 0.94)",
          primaryBtn: "#c46b8d",
          modalBg: "#fdfafc",
          border: "rgba(204, 158, 177, 0.26)"
        },
        dark: {
          canvasBg: "#211a24",
          chatBg: "#171319",
          panelBg: "#1e1820",
          headerBg: "rgba(33, 26, 36, 0.84)",
          searchBg: "rgba(48, 38, 52, 0.80)",
          railBg: "rgba(31, 24, 34, 0.62)",
          railBtnBg: "rgba(52, 40, 56, 0.60)",
          railActiveBg: "#c47496",
          sidebarStickyBg: "rgba(31, 25, 34, 0.92)",
          sidebarHoverBg: "rgba(222, 154, 180, 0.13)",
          sidebarActiveBg: "rgba(196, 116, 150, 0.24)",
          chatHeaderBg: "rgba(29, 23, 32, 0.84)",
          pinnedBg: "rgba(38, 30, 42, 0.90)",
          pinCountBg: "rgba(50, 40, 54, 0.90)",
          dayPillBg: "rgba(44, 35, 48, 0.90)",
          unreadPillBg: "rgba(196, 116, 150, 0.24)",
          incomingBubbleBg: "rgba(36, 29, 40, 0.93)",
          outgoingBubbleBg: "rgba(110, 62, 86, 0.56)",
          composerBg: "rgba(32, 26, 36, 0.90)",
          primaryBtn: "#c47496",
          modalBg: "#211b24",
          border: "rgba(214, 166, 186, 0.18)"
        }
      }
    },
    {
      id: "autumn",
      name: "Thu Lá Vàng",
      badge: "🍁",
      subtitle: "Đèn thu, ghế gỗ, sóc nhỏ cầm hạt dẻ & chim di cư",
      defaultEffect: "autumn",
      palette: {
        light: {
          canvasBg: "#f2e6d6",
          chatBg: "#fcf9f3",
          panelBg: "#f8f1e7",
          headerBg: "rgba(242, 230, 214, 0.86)",
          searchBg: "rgba(255, 253, 250, 0.90)",
          railBg: "rgba(242, 230, 214, 0.65)",
          railBtnBg: "rgba(255, 252, 248, 0.84)",
          railActiveBg: "#c46234",
          sidebarStickyBg: "rgba(246, 236, 223, 0.92)",
          sidebarHoverBg: "rgba(196, 98, 52, 0.09)",
          sidebarActiveBg: "rgba(196, 98, 52, 0.16)",
          chatHeaderBg: "rgba(250, 243, 233, 0.88)",
          pinnedBg: "rgba(245, 233, 216, 0.92)",
          pinCountBg: "rgba(255, 255, 255, 0.90)",
          dayPillBg: "rgba(237, 221, 200, 0.92)",
          unreadPillBg: "rgba(196, 98, 52, 0.17)",
          incomingBubbleBg: "rgba(241, 233, 221, 0.94)",
          outgoingBubbleBg: "rgba(246, 224, 196, 0.95)",
          composerBg: "rgba(255, 253, 250, 0.94)",
          primaryBtn: "#c46234",
          modalBg: "#fdfaf5",
          border: "rgba(204, 152, 92, 0.28)"
        },
        dark: {
          canvasBg: "#221a14",
          chatBg: "#16110e",
          panelBg: "#1e1612",
          headerBg: "rgba(34, 26, 20, 0.84)",
          searchBg: "rgba(48, 36, 28, 0.82)",
          railBg: "rgba(31, 23, 18, 0.64)",
          railBtnBg: "rgba(54, 41, 32, 0.62)",
          railActiveBg: "#cf7342",
          sidebarStickyBg: "rgba(32, 24, 19, 0.92)",
          sidebarHoverBg: "rgba(223, 176, 80, 0.13)",
          sidebarActiveBg: "rgba(207, 115, 66, 0.26)",
          chatHeaderBg: "rgba(29, 22, 18, 0.84)",
          pinnedBg: "rgba(42, 32, 25, 0.90)",
          pinCountBg: "rgba(54, 41, 32, 0.90)",
          dayPillBg: "rgba(48, 36, 28, 0.90)",
          unreadPillBg: "rgba(223, 176, 80, 0.24)",
          incomingBubbleBg: "rgba(39, 30, 24, 0.93)",
          outgoingBubbleBg: "rgba(124, 72, 38, 0.60)",
          composerBg: "rgba(35, 27, 21, 0.90)",
          primaryBtn: "#cf7342",
          modalBg: "#231b15",
          border: "rgba(220, 172, 94, 0.20)"
        }
      }
    }
  ];

  function getThemeById(themeId) {
    if (!themeId) return null;
    return THEMES.find((t) => t.id === themeId) || null;
  }

  function createDefaultConfig() {
    const components = {};
    for (const comp of COMPONENTS) {
      components[comp.key] = {
        enabled: false,
        color: comp.defaultColor,
        opacity: comp.defaultOpacity
      };
    }
    return {
      enabled: true,
      activeThemeId: "",
      themeIntensity: 75,
      effect: {
        enabled: true,
        type: "auto",
        density: "low",
        scope: "page",
        santaIntervalMinutes: 5,
        fireworkIntervalMinutes: 5,
        sakuraIntervalMinutes: 5,
        winterIntervalMinutes: 5,
        autumnIntervalMinutes: 5
      },
      components,
      wallpaper: {
        enabled: false,
        url: "",
        overlay: 40
      }
    };
  }

  function mergeConfig(raw) {
    const base = createDefaultConfig();
    if (!raw || typeof raw !== "object") return base;

    base.enabled = raw.enabled !== false;
    base.activeThemeId = getThemeById(raw.activeThemeId) ? raw.activeThemeId : "";
    base.themeIntensity = clampNumber(raw.themeIntensity, 20, 100, 75);

    if (raw.effect && typeof raw.effect === "object") {
      const validTypes = new Set(EFFECT_OPTIONS.map((o) => o.id));
      const validDensity = new Set(["low", "medium", "high"]);
      const validScope = new Set(["page", "chat"]);
      base.effect = {
        enabled: raw.effect.enabled !== false,
        type: validTypes.has(raw.effect.type) ? raw.effect.type : "auto",
        density: validDensity.has(raw.effect.density) ? raw.effect.density : "low",
        scope: validScope.has(raw.effect.scope) ? raw.effect.scope : "page",
        santaIntervalMinutes: clampNumber(raw.effect.santaIntervalMinutes, 0, 120, 5),
        fireworkIntervalMinutes: clampNumber(raw.effect.fireworkIntervalMinutes, 0, 120, 5),
        sakuraIntervalMinutes: clampNumber(raw.effect.sakuraIntervalMinutes, 0, 120, 5),
        winterIntervalMinutes: clampNumber(raw.effect.winterIntervalMinutes, 0, 120, 5),
        autumnIntervalMinutes: clampNumber(raw.effect.autumnIntervalMinutes, 0, 120, 5)
      };
    }

    if (raw.components && typeof raw.components === "object") {
      for (const comp of COMPONENTS) {
        const incoming = raw.components[comp.key];
        if (incoming && typeof incoming === "object") {
          base.components[comp.key] = {
            enabled: Boolean(incoming.enabled),
            color: isValidHex(incoming.color) ? incoming.color : comp.defaultColor,
            opacity: clampNumber(incoming.opacity, 0, 100, comp.defaultOpacity)
          };
        }
      }
    }

    if (raw.wallpaper && typeof raw.wallpaper === "object") {
      base.wallpaper = {
        enabled: Boolean(raw.wallpaper.enabled),
        url: typeof raw.wallpaper.url === "string" ? raw.wallpaper.url : "",
        overlay: clampNumber(raw.wallpaper.overlay, 0, 85, 40)
      };
    }

    return base;
  }

  function resolveActiveEffectType(config) {
    const cfg = mergeConfig(config);
    if (!cfg.enabled || !cfg.effect.enabled) return "none";
    if (cfg.effect.type === "none") return "none";
    if (cfg.effect.type !== "auto") return cfg.effect.type;
    const theme = getThemeById(cfg.activeThemeId);
    return theme ? theme.defaultEffect : "none";
  }

  function isValidHex(value) {
    return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
  }

  function clampNumber(value, min, max, fallback) {
    const num = Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, Math.round(num)));
  }

  function hexToRgba(hex, opacityPercent) {
    const safeHex = isValidHex(hex) ? hex : "#000000";
    const r = parseInt(safeHex.slice(1, 3), 16);
    const g = parseInt(safeHex.slice(3, 5), 16);
    const b = parseInt(safeHex.slice(5, 7), 16);
    const alpha = clampNumber(opacityPercent, 0, 100, 100) / 100;
    if (alpha >= 1) return safeHex;
    return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
  }

  function parseCssColorToHexOpacity(cssColor, fallbackHex = "#ffffff", fallbackOpacity = 100) {
    if (typeof cssColor !== "string") {
      return { color: fallbackHex, opacity: fallbackOpacity };
    }
    const trimmed = cssColor.trim();
    if (isValidHex(trimmed)) {
      return { color: trimmed.toLowerCase(), opacity: 100 };
    }
    const rgbaMatch = trimmed.match(
      /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*([0-9.]+))?\s*\)$/i
    );
    if (rgbaMatch) {
      const toHex = (n) => clampNumber(n, 0, 255, 0).toString(16).padStart(2, "0");
      const color = `#${toHex(rgbaMatch[1])}${toHex(rgbaMatch[2])}${toHex(rgbaMatch[3])}`;
      const alpha = rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1;
      const opacity = clampNumber(Math.round(alpha * 100), 10, 100, fallbackOpacity);
      return { color, opacity };
    }
    return { color: fallbackHex, opacity: fallbackOpacity };
  }

  function getThemeComponentDefaults(themeId, mode = "light") {
    const theme = getThemeById(themeId);
    const map = {};
    if (!theme) {
      for (const comp of COMPONENTS) {
        map[comp.key] = { color: comp.defaultColor, opacity: comp.defaultOpacity };
      }
      return map;
    }

    const p = mode === "dark" ? theme.palette.dark : theme.palette.light;
    const sourceByKey = {
      pageBg: p.canvasBg,
      headerBg: p.headerBg,
      searchBg: p.searchBg,
      sidebarBg: p.panelBg,
      sidebarActiveBg: p.sidebarActiveBg,
      chatBg: p.chatBg,
      chatHeaderBg: p.chatHeaderBg,
      pinnedBg: p.pinnedBg,
      incomingBubbleBg: p.incomingBubbleBg,
      outgoingBubbleBg: p.outgoingBubbleBg,
      composerBg: p.composerBg,
      rightPanelBg: p.panelBg
    };

    for (const comp of COMPONENTS) {
      map[comp.key] = parseCssColorToHexOpacity(
        sourceByKey[comp.key],
        comp.defaultColor,
        comp.defaultOpacity
      );
    }
    return map;
  }

  function sanitizeImageUrl(rawUrl) {
    if (typeof rawUrl !== "string") return "";
    const trimmed = rawUrl.trim();
    if (!trimmed) return "";
    const isAllowed =
      /^https?:\/\//i.test(trimmed) ||
      /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,/i.test(trimmed);
    if (!isAllowed) return "";
    return trimmed.replace(/["\\\n\r]/g, "");
  }

  function buildModeThemeBlock(theme, mode, artOpacity) {
    const art = globalScope.SocchatThemesArt;
    const p = mode === "dark" ? theme.palette.dark : theme.palette.light;
    const prefix = mode === "dark" ? 'html[data-theme="dark"]' : 'html:not([data-theme="dark"])';

    const pageUri = art ? art.getThemeSvgUri(theme.id, "page", mode, artOpacity) : "";
    const sidebarTopUri = art ? art.getThemeSvgUri(theme.id, "sidebarTop", mode, artOpacity) : "";
    const sidebarUri = art ? art.getThemeSvgUri(theme.id, "sidebar", mode, artOpacity) : "";
    const chatUri = art ? art.getThemeSvgUri(theme.id, "chat", mode, artOpacity) : "";
    const rightPanelUri = art ? art.getThemeSvgUri(theme.id, "rightPanel", mode, artOpacity) : "";
    const threadUri = art ? art.getThemeSvgUri(theme.id, "thread", mode, artOpacity) : "";

    return `
/* === ${theme.id} (${mode}) === */
${prefix} {
  --color-base-canvas: ${p.canvasBg} !important;
  --color-base-background: ${p.chatBg} !important;
  --color-base-card: ${p.modalBg} !important;
  --color-base-surface: ${p.modalBg} !important;
  --color-home-glow: transparent !important;
  --color-base-input-subtle: ${p.searchBg} !important;
  --color-base-input-surface: ${p.composerBg} !important;
  --color-state-layer-card-hover: ${p.sidebarHoverBg} !important;
  --color-state-layer-background-selected: ${p.sidebarActiveBg} !important;
  --color-decoration-bgr-bubble-tin-nhan: ${p.incomingBubbleBg} !important;
  --color-decoration-bgr-bubble-tin-nhan-thread: ${p.incomingBubbleBg} !important;
  --color-decoration-bgr-bubble-tin-gui: ${p.outgoingBubbleBg} !important;
  --color-base-border: ${p.border} !important;
  --color-decoration-border-homeweb: ${p.border} !important;
  --color-base-primary: ${p.primaryBtn} !important;
  --color-base-primary-muted: ${p.sidebarActiveBg} !important;
}

/* Tier A: 8 regions with dedicated 2D vector art */
${prefix} body,
${prefix} #root > div[class*="_page_"] {
  background-color: ${p.canvasBg} !important;
  background-image: url("${pageUri}") !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
}

${prefix} aside[class*="_nav_"] > [class*="_card_"]:first-child {
  background-color: ${p.panelBg} !important;
  background-image: url("${sidebarTopUri}") !important;
  background-size: cover !important;
  background-position: top right !important;
  background-repeat: no-repeat !important;
}

${prefix} aside[class*="_nav_"] > [class*="_card_"]:not(:first-child),
${prefix} aside[class*="_list_"] [class*="_card_"] {
  background-color: ${p.panelBg} !important;
  background-image: url("${sidebarUri}") !important;
  background-size: cover !important;
  background-position: top center !important;
  background-repeat: no-repeat !important;
}

${prefix} main > [class*="_panel_"] {
  background-color: ${p.chatBg} !important;
  border-color: ${p.border} !important;
}

${prefix} main > [class*="_panel_"] > [class*="_chat_"] {
  background-color: ${p.chatBg} !important;
  background-image: url("${chatUri}") !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
}

${prefix} main > [class*="_panel_"] > [class*="_chat_"] [class*="_typingBox_"] {
  background: transparent !important;
}

${prefix} main > [class*="_panel_"] > [class*="_menu_"] {
  background-color: ${p.panelBg} !important;
  background-image: url("${rightPanelUri}") !important;
  background-size: cover !important;
  background-position: top center !important;
  background-repeat: no-repeat !important;
}

${prefix} main > [class*="_panel_"] > [class*="_thread_"] {
  background-color: ${p.panelBg} !important;
  background-image: url("${threadUri}") !important;
  background-size: 240px 240px !important;
  background-repeat: repeat !important;
}

/* Tier B: 5 frosted functional bars */
${prefix} #root > div[class*="_page_"] > header[class*="_header_"] {
  background: ${p.headerBg} !important;
  backdrop-filter: blur(8px) !important;
}

${prefix} #root > div[class*="_page_"] > header button[class*="_search_"] {
  background: ${p.searchBg} !important;
  border: 1px solid ${p.border} !important;
}

${prefix} nav[class*="_rail_"] {
  background: ${p.railBg} !important;
}
${prefix} nav[class*="_rail_"] button[class*="_item_"] {
  background: ${p.railBtnBg} !important;
}
${prefix} nav[class*="_rail_"] button[class*="_item_"][data-active="true"] {
  background: ${p.railActiveBg} !important;
}

${prefix} aside[class*="_nav_"] [class*="_headRow_"],
${prefix} aside[class*="_nav_"] [class*="_headStick_"] {
  background: ${p.sidebarStickyBg} !important;
  backdrop-filter: blur(6px) !important;
}

${prefix} main > [class*="_panel_"] > [class*="_chat_"] > header[class*="_header_"] {
  background: ${p.chatHeaderBg} !important;
  border-bottom: 1px solid ${p.border} !important;
  backdrop-filter: blur(8px) !important;
}

${prefix} main > [class*="_panel_"] > [class*="_chat_"] [class*="_banner_"] {
  background: ${p.pinnedBg} !important;
  border-bottom: 1px solid ${p.border} !important;
  backdrop-filter: blur(6px) !important;
}
${prefix} main > [class*="_panel_"] > [class*="_chat_"] [class*="_banner_"] [class*="_count_"] {
  background: ${p.pinCountBg} !important;
}

/* Tier C: Clean content surfaces (bubbles, dividers, selection, modals) */
${prefix} [data-mine="false"] [class*="_bubble_"]:not([data-card]) {
  --bubble-bg: ${p.incomingBubbleBg} !important;
  background: ${p.incomingBubbleBg} !important;
  border: 1px solid ${p.border} !important;
}
${prefix} [data-mine="true"] [class*="_bubble_"]:not([data-card]) {
  --bubble-bg: ${p.outgoingBubbleBg} !important;
  background: ${p.outgoingBubbleBg} !important;
  border: 1px solid ${p.border} !important;
}
${prefix} main [class*="_day_"] span {
  background: ${p.dayPillBg} !important;
}
${prefix} main [class*="_unreadDivider_"] span {
  background: ${p.unreadPillBg} !important;
}
${prefix} aside[class*="_nav_"] a[class*="_row_"][data-active="true"],
${prefix} aside[class*="_nav_"] button[class*="_filter_"][data-active="true"],
${prefix} aside[class*="_list_"] [class*="_row_"].active {
  background: ${p.sidebarActiveBg} !important;
}
`;
  }

  function buildCustomCss(rawConfig) {
    const config = mergeConfig(rawConfig);
    if (!config.enabled) return "";

    const rules = [];
    const rootVars = [];

    // 1. Apply 2D Artistic Theme Pack for BOTH light and dark system themes
    const activeTheme = getThemeById(config.activeThemeId);
    if (activeTheme) {
      const artOpacity = clampNumber(config.themeIntensity, 20, 100, 75) / 100;
      rules.push(buildModeThemeBlock(activeTheme, "light", artOpacity));
      rules.push(buildModeThemeBlock(activeTheme, "dark", artOpacity));
    }

    // 2. Apply optional individual component overrides on top
    const c = config.components;
    const getVal = (key) => {
      const item = c[key];
      if (!item || !item.enabled) return null;
      return hexToRgba(item.color, item.opacity);
    };

    // Helper so manual overrides ALWAYS outrank both light & dark theme pack rules
    const bothModes = (selectorList) =>
      selectorList
        .map((sel) => `html:root[data-theme="dark"] ${sel},\nhtml:root:not([data-theme="dark"]) ${sel}`)
        .join(",\n");

    const pageBg = getVal("pageBg");
    if (pageBg) {
      rootVars.push(`--color-base-canvas: ${pageBg} !important;`);
      rootVars.push(`--color-home-glow: transparent !important;`);
      rules.push(`
${bothModes(["body", '#root > div[class*="_page_"]'])} {
  background-image: none !important;
  background-color: ${pageBg} !important;
}`);
    }

    const headerBg = getVal("headerBg");
    if (headerBg) {
      rules.push(`
${bothModes(['#root > div[class*="_page_"] > header[class*="_header_"]'])} {
  background: ${headerBg} !important;
}`);
    }

    const searchBg = getVal("searchBg");
    if (searchBg) {
      rootVars.push(`--color-base-input-subtle: ${searchBg} !important;`);
      rules.push(`
${bothModes(['#root > div[class*="_page_"] > header button[class*="_search_"]'])} {
  background: ${searchBg} !important;
}`);
    }

    const sidebarBg = getVal("sidebarBg");
    if (sidebarBg) {
      rules.push(`
${bothModes([
  'aside[class*="_nav_"] > [class*="_card_"]:first-child',
  'aside[class*="_nav_"] > [class*="_card_"]:not(:first-child)',
  'aside[class*="_nav_"] [class*="_headRow_"]',
  'aside[class*="_nav_"] [class*="_headStick_"]',
  'aside[class*="_list_"] [class*="_card_"]'
])} {
  background-image: none !important;
  background-color: ${sidebarBg} !important;
}`);
    }

    const sidebarActiveBg = getVal("sidebarActiveBg");
    if (sidebarActiveBg) {
      rootVars.push(`--color-state-layer-background-selected: ${sidebarActiveBg} !important;`);
      rules.push(`
${bothModes([
  'aside[class*="_nav_"] a[class*="_row_"][data-active="true"]',
  'aside[class*="_nav_"] button[class*="_filter_"][data-active="true"]',
  'aside[class*="_list_"] [class*="_row_"].active'
])} {
  background: ${sidebarActiveBg} !important;
}`);
    }

    const chatBg = getVal("chatBg");
    const safeWallpaperUrl = config.wallpaper.enabled ? sanitizeImageUrl(config.wallpaper.url) : "";
    const wallpaperOverlay = clampNumber(config.wallpaper.overlay, 0, 85, 40) / 100;

    if (chatBg && !safeWallpaperUrl) {
      rules.push(`
${bothModes(['main > [class*="_panel_"]', 'main > [class*="_panel_"] > [class*="_chat_"]'])} {
  background-image: none !important;
  background-color: ${chatBg} !important;
}
${bothModes(['main > [class*="_panel_"] > [class*="_chat_"] [class*="_typingBox_"]'])} {
  background: transparent !important;
}`);
    } else if (safeWallpaperUrl) {
      const baseColor = chatBg || "var(--color-base-background)";
      rules.push(`
${bothModes(['main > [class*="_panel_"]'])} {
  background-color: ${baseColor} !important;
}
html:root[data-theme="dark"] main > [class*="_panel_"] > [class*="_chat_"] {
  background-color: ${baseColor} !important;
  background-image: linear-gradient(rgba(0, 0, 0, ${wallpaperOverlay.toFixed(2)}), rgba(0, 0, 0, ${wallpaperOverlay.toFixed(2)})), url("${safeWallpaperUrl}") !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
}
html:root:not([data-theme="dark"]) main > [class*="_panel_"] > [class*="_chat_"] {
  background-color: ${baseColor} !important;
  background-image: linear-gradient(rgba(255, 255, 255, ${wallpaperOverlay.toFixed(2)}), rgba(255, 255, 255, ${wallpaperOverlay.toFixed(2)})), url("${safeWallpaperUrl}") !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
}
${bothModes(['main > [class*="_panel_"] > [class*="_chat_"] [class*="_typingBox_"]'])} {
  background: transparent !important;
}`);
    }

    const chatHeaderBg = getVal("chatHeaderBg");
    if (chatHeaderBg) {
      rules.push(`
${bothModes(['main > [class*="_panel_"] > [class*="_chat_"] > header[class*="_header_"]'])} {
  background: ${chatHeaderBg} !important;
}`);
    }

    const pinnedBg = getVal("pinnedBg");
    if (pinnedBg) {
      rules.push(`
${bothModes(['main > [class*="_panel_"] > [class*="_chat_"] [class*="_banner_"]'])} {
  background: ${pinnedBg} !important;
}`);
    }

    const incomingBubbleBg = getVal("incomingBubbleBg");
    if (incomingBubbleBg) {
      rootVars.push(`--color-decoration-bgr-bubble-tin-nhan: ${incomingBubbleBg} !important;`);
      rootVars.push(`--color-decoration-bgr-bubble-tin-nhan-thread: ${incomingBubbleBg} !important;`);
      rules.push(`
${bothModes(['[data-mine="false"] [class*="_bubble_"]:not([data-card])'])} {
  --bubble-bg: ${incomingBubbleBg} !important;
  background: ${incomingBubbleBg} !important;
}`);
    }

    const outgoingBubbleBg = getVal("outgoingBubbleBg");
    if (outgoingBubbleBg) {
      rootVars.push(`--color-decoration-bgr-bubble-tin-gui: ${outgoingBubbleBg} !important;`);
      rules.push(`
${bothModes(['[data-mine="true"] [class*="_bubble_"]:not([data-card])'])} {
  --bubble-bg: ${outgoingBubbleBg} !important;
  background: ${outgoingBubbleBg} !important;
}`);
    }

    const composerBg = getVal("composerBg");
    if (composerBg) {
      rootVars.push(`--color-base-input-surface: ${composerBg} !important;`);
    }

    const rightPanelBg = getVal("rightPanelBg");
    if (rightPanelBg) {
      rules.push(`
${bothModes(['main > [class*="_panel_"] > [class*="_menu_"]', 'main > [class*="_panel_"] > [class*="_thread_"]'])} {
  background-image: none !important;
  background-color: ${rightPanelBg} !important;
}`);
    }

    if (rootVars.length > 0) {
      rules.push(`html:root[data-theme="dark"],
html:root:not([data-theme="dark"]) {
  ${rootVars.join("\n  ")}
}`);
    }

    return rules.join("\n").trim();
  }

  const api = {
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
    getThemeById,
    createDefaultConfig,
    mergeConfig,
    resolveActiveEffectType,
    hexToRgba,
    parseCssColorToHexOpacity,
    getThemeComponentDefaults,
    sanitizeImageUrl,
    buildCustomCss
  };

  globalScope.SocchatBgCustomizer = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
