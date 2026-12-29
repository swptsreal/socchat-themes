(function initSocchatThemeEffects(globalScope) {
  const CANVAS_ID = "socchat-theme-effects-canvas";
  const DENSITY_COUNTS = { low: 20, medium: 38, high: 60 };
  const SANTA_INITIAL_DELAY_MS = 3200; // Gentle preview ~3s after enabling Christmas
  const FIREWORK_INITIAL_DELAY_MS = 2600; // Opening Tết fireworks ~2.6s after enabling Tết
  const SAKURA_INITIAL_DELAY_MS = 2600; // Opening Sakura breeze ~2.6s after enabling Sakura
  const WINTER_INITIAL_DELAY_MS = 2600; // Opening Winter Aurora ~2.6s after enabling Winter
  const AUTUMN_INITIAL_DELAY_MS = 2600; // Opening Autumn gust ~2.6s after enabling Autumn

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let particles = [];
  let stars = [];
  let activeEffect = "none";
  let activeDensity = "low";
  let activeScope = "page";
  let isChristmasTheme = false;
  let isTetTheme = false;
  let isSakuraTheme = false;
  let isWinterTheme = false;
  let isAutumnTheme = false;
  let santaIntervalMs = 5 * 60 * 1000;
  let fireworkIntervalMs = 5 * 60 * 1000;
  let sakuraIntervalMs = 5 * 60 * 1000;
  let winterIntervalMs = 5 * 60 * 1000;
  let autumnIntervalMs = 5 * 60 * 1000;
  let lastTime = 0;
  let width = 0;
  let height = 0;
  let scopeInterval = null;

  // Santa & Reindeer flyby + falling gifts state
  let santaTimer = null;
  let santaRun = null;
  let fallingGifts = [];
  let sleighTrails = [];
  const santaImages = { light: null, dark: null };

  // Tết Fireworks launch & burst state
  let fireworkTimer = null;
  let salvoTimers = [];
  let fireworkRockets = [];
  let fireworkSparks = [];
  let fireworkHalos = [];

  // Sakura Hanafubuki (wind ribbons + swirling petals + pastel butterflies) state
  let sakuraTimer = null;
  let sakuraWaveTimers = [];
  let sakuraRibbons = [];
  let sakuraGustPetals = [];
  let sakuraButterflies = [];

  // Winter Aurora Borealis + Crystal Snow Flurry state
  let winterTimer = null;
  let winterWaveTimers = [];
  let winterAurora = null;
  let winterCrystals = [];

  // Autumn Leaf Gust + Migrating Birds V-flock state
  let autumnTimer = null;
  let autumnWaveTimers = [];
  let autumnRibbons = [];
  let autumnGustLeaves = [];
  let autumnBirds = [];

  function isDarkMode() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function getTargetRect() {
    if (activeScope === "chat") {
      const chatEl = document.querySelector('main > [class*="_panel_"] > [class*="_chat_"]');
      if (chatEl) {
        const rect = chatEl.getBoundingClientRect();
        if (rect.width > 40 && rect.height > 40) {
          return {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
            visible: true
          };
        }
      }
      return { left: 0, top: 0, width: 0, height: 0, visible: false };
    }
    return {
      left: 0,
      top: 0,
      width: window.innerWidth,
      height: window.innerHeight,
      visible: true
    };
  }

  function ensureCanvas() {
    if (!document.body) return null;
    if (!canvas || !document.body.contains(canvas)) {
      canvas = document.getElementById(CANVAS_ID);
      if (!canvas) {
        canvas = document.createElement("canvas");
        canvas.id = CANVAS_ID;
        canvas.setAttribute("aria-hidden", "true");
        canvas.style.cssText =
          "position:fixed;pointer-events:none;z-index:2147483640;display:block;border-radius:14px;";
        document.body.appendChild(canvas);
      }
      ctx = canvas.getContext("2d");
      width = 0;
      height = 0;
    }
    return canvas;
  }

  function syncCanvasBounds() {
    if (!canvas) return false;
    const rect = getTargetRect();
    if (!rect.visible) {
      canvas.style.display = "none";
      return false;
    }
    canvas.style.display = "block";
    canvas.style.left = `${Math.round(rect.left)}px`;
    canvas.style.top = `${Math.round(rect.top)}px`;
    canvas.style.width = `${Math.round(rect.width)}px`;
    canvas.style.height = `${Math.round(rect.height)}px`;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const nextW = Math.max(1, Math.round(rect.width));
    const nextH = Math.max(1, Math.round(rect.height));
    const targetBmpW = Math.round(nextW * dpr);
    const targetBmpH = Math.round(nextH * dpr);
    if (
      width !== nextW ||
      height !== nextH ||
      canvas.width !== targetBmpW ||
      canvas.height !== targetBmpH
    ) {
      width = nextW;
      height = nextH;
      canvas.width = targetBmpW;
      canvas.height = targetBmpH;
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return true;
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function createParticle(effectType, spawnAtTop) {
    const w = width || window.innerWidth || 1200;
    const h = height || window.innerHeight || 800;
    const y = spawnAtTop ? rand(-30, -6) : rand(0, h);
    const x = rand(-20, w + 20);

    if (effectType === "snow" || effectType === "christmas") {
      const layer = Math.random();
      const isFlake = layer > 0.72;
      return {
        kind: isFlake ? "flake" : "dot",
        x,
        y,
        r: isFlake ? rand(4.5, 8) : rand(1.8, 4.2),
        vy: rand(18, 44) * (0.6 + layer * 0.6),
        vx: rand(-8, 10),
        swayAmp: rand(8, 22),
        swaySpeed: rand(0.6, 1.4),
        phase: rand(0, Math.PI * 2),
        rot: rand(0, Math.PI * 2),
        vRot: rand(-0.6, 0.6),
        alpha: rand(0.35, 0.78)
      };
    }

    if (effectType === "tet") {
      const pick = Math.random();
      const kind = pick < 0.44 ? "peach" : pick < 0.86 ? "mai" : "spark";
      return {
        kind,
        x,
        y,
        r: kind === "spark" ? rand(1.8, 3.2) : rand(4.5, 7.8),
        vy: kind === "spark" ? rand(14, 28) : rand(22, 46),
        vx: rand(-10, 14),
        swayAmp: rand(12, 26),
        swaySpeed: rand(0.7, 1.5),
        phase: rand(0, Math.PI * 2),
        rot: rand(0, Math.PI * 2),
        vRot: rand(-1.3, 1.3),
        tilt: rand(0, Math.PI * 2),
        vTilt: rand(1.0, 2.2),
        alpha: rand(0.45, 0.82)
      };
    }

    if (effectType === "sakura") {
      return {
        kind: "sakura",
        x,
        y,
        r: rand(5, 8.5),
        vy: rand(20, 44),
        vx: rand(12, 28),
        swayAmp: rand(14, 28),
        swaySpeed: rand(0.8, 1.6),
        phase: rand(0, Math.PI * 2),
        rot: rand(0, Math.PI * 2),
        vRot: rand(-1.4, 1.4),
        tilt: rand(0, Math.PI * 2),
        vTilt: rand(1.2, 2.4),
        alpha: rand(0.48, 0.82)
      };
    }

    // autumn
    const isMaple = Math.random() < 0.55;
    return {
      kind: isMaple ? "maple" : "ginkgo",
      variant: Math.floor(Math.random() * 3),
      x,
      y,
      r: rand(6.5, 10.5),
      vy: rand(22, 46),
      vx: rand(-8, 16),
      swayAmp: rand(18, 36),
      swaySpeed: rand(0.7, 1.35),
      phase: rand(0, Math.PI * 2),
      rot: rand(0, Math.PI * 2),
      vRot: rand(-1.1, 1.1),
      tilt: rand(0, Math.PI * 2),
      vTilt: rand(0.9, 1.8),
      alpha: rand(0.45, 0.78)
    };
  }

  function populateParticles() {
    const baseCount = DENSITY_COUNTS[activeDensity] || 20;
    const count = activeScope === "chat" ? Math.max(10, Math.round(baseCount * 0.65)) : baseCount;
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push(createParticle(activeEffect, false));
    }

    stars = [];
    if (activeEffect === "christmas") {
      const starCount = Math.max(6, Math.round(count * 0.35));
      const w = width || window.innerWidth || 1200;
      const h = (height || window.innerHeight || 800) * 0.36;
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: rand(20, w - 20),
          y: rand(12, Math.max(40, h)),
          r: rand(3.5, 6.5),
          phase: rand(0, Math.PI * 2),
          speed: rand(1.1, 2.4)
        });
      }
    }
  }

  function drawSnowflake(c, r, color) {
    c.strokeStyle = color;
    c.lineWidth = 1.1;
    c.lineCap = "round";
    c.beginPath();
    for (let i = 0; i < 3; i++) {
      const ang = (i * Math.PI) / 3;
      const dx = Math.cos(ang) * r;
      const dy = Math.sin(ang) * r;
      c.moveTo(-dx, -dy);
      c.lineTo(dx, dy);
    }
    c.stroke();
  }

  function drawStar4(c, x, y, r, color, alpha) {
    c.save();
    c.translate(x, y);
    c.globalAlpha = alpha;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, -r);
    c.quadraticCurveTo(0, 0, r, 0);
    c.quadraticCurveTo(0, 0, 0, r);
    c.quadraticCurveTo(0, 0, -r, 0);
    c.quadraticCurveTo(0, 0, 0, -r);
    c.fill();
    c.restore();
  }

  function drawPetal(c, r, fill, notched) {
    c.fillStyle = fill;
    c.beginPath();
    c.moveTo(0, r);
    c.bezierCurveTo(-r * 0.85, r * 0.3, -r * 0.7, -r * 0.85, notched ? -r * 0.15 : 0, -r);
    if (notched) {
      c.lineTo(0, -r * 0.62);
      c.lineTo(r * 0.15, -r);
    }
    c.bezierCurveTo(r * 0.7, -r * 0.85, r * 0.85, r * 0.3, 0, r);
    c.closePath();
    c.fill();
  }

  function drawAutumnLeaf(c, kind, r, fill) {
    c.fillStyle = fill;
    c.beginPath();
    if (kind === "ginkgo") {
      c.moveTo(0, r * 0.8);
      c.lineTo(0, r * 0.25);
      c.bezierCurveTo(-r * 0.9, r * 0.1, -r * 1.0, -r * 0.6, -r * 0.5, -r * 0.85);
      c.quadraticCurveTo(-r * 0.15, -r * 0.9, 0, -r * 0.5);
      c.quadraticCurveTo(r * 0.15, -r * 0.9, r * 0.5, -r * 0.85);
      c.bezierCurveTo(r * 1.0, -r * 0.6, r * 0.9, r * 0.1, 0, r * 0.25);
    } else {
      // Simplified clean 2D maple silhouette
      c.moveTo(0, -r);
      c.lineTo(r * 0.22, -r * 0.48);
      c.lineTo(r * 0.75, -r * 0.6);
      c.lineTo(r * 0.45, -r * 0.1);
      c.lineTo(r * 0.88, r * 0.15);
      c.lineTo(r * 0.36, r * 0.3);
      c.lineTo(r * 0.42, r * 0.72);
      c.lineTo(0, r * 0.45);
      c.lineTo(-r * 0.42, r * 0.72);
      c.lineTo(-r * 0.36, r * 0.3);
      c.lineTo(-r * 0.88, r * 0.15);
      c.lineTo(-r * 0.45, -r * 0.1);
      c.lineTo(-r * 0.75, -r * 0.6);
      c.lineTo(-r * 0.22, -r * 0.48);
    }
    c.closePath();
    c.fill();
  }

  function getSantaImage(dark) {
    const mode = dark ? "dark" : "light";
    if (!santaImages[mode] && globalScope.SocchatThemesArt && globalScope.SocchatThemesArt.getSantaSleighSvgUri) {
      const img = new Image();
      img.src = globalScope.SocchatThemesArt.getSantaSleighSvgUri(mode);
      santaImages[mode] = img;
    }
    return santaImages[mode];
  }

  function clearSantaSchedule() {
    if (santaTimer) {
      clearTimeout(santaTimer);
      santaTimer = null;
    }
  }

  function scheduleNextSanta(delayMs) {
    clearSantaSchedule();
    if (!isChristmasTheme || activeEffect === "none" || santaIntervalMs <= 0 || prefersReducedMotion()) {
      return;
    }
    santaTimer = setTimeout(() => {
      santaTimer = null;
      if (!isChristmasTheme || activeEffect === "none" || santaIntervalMs <= 0) return;
      if (!document.hidden) {
        startSantaFlyby();
      }
      scheduleNextSanta(santaIntervalMs);
    }, delayMs);
  }

  function startSantaFlyby() {
    if (!canvas) {
      if (!document.body) return;
      ensureCanvas();
      syncCanvasBounds();
    }
    const w = width || window.innerWidth || 1200;
    const h = height || window.innerHeight || 800;
    const sleighW = Math.min(250, Math.max(175, Math.round(w * 0.21)));
    const sleighH = Math.round(sleighW * (116 / 300));
    const speed = Math.max(125, Math.min(210, (w + sleighW * 2) / 8.5));
    const baseY = Math.max(46, Math.min(135, h * 0.14));

    // Preload both light/dark images
    getSantaImage(false);
    getSantaImage(true);

    // 5 evenly spaced gift drop checkpoints across the visible width
    const dropXs = [0.16, 0.33, 0.50, 0.67, 0.83].map(
      (frac) => w * frac + rand(-24, 24)
    );

    santaRun = {
      x: -sleighW - 20,
      baseY,
      y: baseY,
      w: sleighW,
      h: sleighH,
      vx: speed,
      phase: rand(0, Math.PI * 2),
      dropXs,
      dropIdx: 0,
      trailCooldown: 0
    };
  }

  function spawnGiftFromSleigh(x, y) {
    const palettes = [
      { box: "#d64541", ribbon: "#ffffff" }, // Red gift, white ribbon
      { box: "#2f7d57", ribbon: "#d64541" }, // Pine green gift, red ribbon
      { box: "#78a9d6", ribbon: "#ffffff" }, // Snow-blue gift, white ribbon
      { box: "#ffffff", ribbon: "#d64541" }  // Snow-white gift, red ribbon
    ];
    const pal = palettes[Math.floor(Math.random() * palettes.length)];
    const size = rand(18, 25);
    fallingGifts.push({
      x,
      y,
      w: size,
      h: size * rand(0.86, 1.05),
      box: pal.box,
      ribbon: pal.ribbon,
      vx: rand(-16, 22),
      vy: rand(42, 68),
      swayAmp: rand(12, 24),
      swaySpeed: rand(1.4, 2.3),
      phase: rand(0, Math.PI * 2),
      rot: rand(-0.25, 0.25),
      vRot: rand(-0.55, 0.55),
      alpha: 0.96
    });
  }

  function drawGiftBox(c, g, dark) {
    c.save();
    c.translate(g.x, g.y);
    c.rotate(g.rot);
    c.globalAlpha = g.alpha;

    const hw = g.w / 2;
    const hh = g.h / 2;
    const lidH = Math.max(4, g.h * 0.26);
    const ribW = Math.max(3, g.w * 0.2);

    // Subtle soft shadow outline so white gifts pop cleanly on light backgrounds
    c.fillStyle = g.box;
    c.strokeStyle = dark ? "rgba(255,255,255,0.22)" : "rgba(78,129,173,0.30)";
    c.lineWidth = 1;

    // Box body
    c.beginPath();
    c.roundRect(-hw, -hh + lidH, g.w, g.h - lidH, 2.5);
    c.fill();
    c.stroke();

    // Box lid
    c.beginPath();
    c.roundRect(-hw - 1.5, -hh, g.w + 3, lidH, 2);
    c.fill();
    c.stroke();

    // Vertical & horizontal ribbon
    c.fillStyle = g.ribbon;
    c.fillRect(-ribW / 2, -hh, ribW, g.h);
    c.fillRect(-hw, -hh + lidH + (g.h - lidH - ribW) / 2, g.w, ribW);

    // Ribbon bow loops on top
    c.strokeStyle = g.ribbon;
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(0, -hh);
    c.bezierCurveTo(-8, -hh - 8, -10, -hh + 1, 0, -hh);
    c.bezierCurveTo(8, -hh - 8, 10, -hh + 1, 0, -hh);
    c.stroke();

    c.restore();
  }

  function updateAndDrawSanta(c, dt, dark) {
    // 1. Update & draw sparkling stardust trail behind sleigh
    for (let i = sleighTrails.length - 1; i >= 0; i--) {
      const tr = sleighTrails[i];
      tr.life -= dt;
      if (tr.life <= 0) {
        sleighTrails.splice(i, 1);
        continue;
      }
      tr.y += 10 * dt;
      const ratio = tr.life / tr.maxLife;
      drawStar4(c, tr.x, tr.y, tr.r * ratio, tr.color, ratio * 0.72);
    }

    // 2. Update & draw Santa + Reindeer Sleigh
    if (santaRun) {
      santaRun.x += santaRun.vx * dt;
      santaRun.phase += 2.6 * dt;
      santaRun.y = santaRun.baseY + Math.sin(santaRun.phase) * 9;

      // Spawn subtle stardust behind runners
      santaRun.trailCooldown -= dt;
      if (santaRun.trailCooldown <= 0) {
        santaRun.trailCooldown = 0.09;
        sleighTrails.push({
          x: santaRun.x + santaRun.w * 0.12 + rand(-6, 6),
          y: santaRun.y + santaRun.h * 0.72 + rand(-8, 8),
          r: rand(3, 5.5),
          color: Math.random() < 0.6 ? (dark ? "#f4c868" : "#e5a93b") : (dark ? "#eef6fc" : "#78a9d6"),
          life: 0.9,
          maxLife: 0.9
        });
      }

      // Drop wrapped gifts from Santa's gift sack as sleigh crosses checkpoints
      const sackX = santaRun.x + santaRun.w * 0.18;
      const sackY = santaRun.y + santaRun.h * 0.62;
      while (santaRun.dropIdx < santaRun.dropXs.length && sackX >= santaRun.dropXs[santaRun.dropIdx]) {
        spawnGiftFromSleigh(sackX, sackY);
        santaRun.dropIdx++;
      }

      const img = getSantaImage(dark);
      if (img && img.complete && img.naturalWidth > 0) {
        c.save();
        const cx = santaRun.x + santaRun.w / 2;
        const cy = santaRun.y + santaRun.h / 2;
        c.translate(cx, cy);
        c.rotate(Math.cos(santaRun.phase) * 0.045);
        c.drawImage(img, -santaRun.w / 2, -santaRun.h / 2, santaRun.w, santaRun.h);
        c.restore();
      }

      if (santaRun.x > width + 40) {
        santaRun = null;
      }
    }

    // 3. Update & draw falling gifts
    for (let i = fallingGifts.length - 1; i >= 0; i--) {
      const g = fallingGifts[i];
      g.phase += g.swaySpeed * dt;
      g.y += g.vy * dt;
      g.x += (g.vx + Math.sin(g.phase) * g.swayAmp) * dt;
      g.rot += g.vRot * dt;

      // Gently fade out near bottom edge
      if (g.y > height - 70) {
        g.alpha = Math.max(0, (height - g.y) / 70);
      }

      if (g.y > height + 30) {
        fallingGifts.splice(i, 1);
        continue;
      }
      drawGiftBox(c, g, dark);
    }
  }

  // === Tết Fireworks (launch rockets + 3 artistic 2D burst patterns) ===
  function clearFireworkTimer() {
    if (fireworkTimer) {
      clearTimeout(fireworkTimer);
      fireworkTimer = null;
    }
  }

  function clearSalvoTimers() {
    for (const id of salvoTimers) {
      clearTimeout(id);
    }
    salvoTimers = [];
  }

  function clearFireworkSchedule() {
    clearFireworkTimer();
    clearSalvoTimers();
  }

  function scheduleNextFireworks(delayMs) {
    clearFireworkTimer();
    if (!isTetTheme || activeEffect === "none" || fireworkIntervalMs <= 0 || prefersReducedMotion()) {
      return;
    }
    fireworkTimer = setTimeout(() => {
      fireworkTimer = null;
      if (!isTetTheme || activeEffect === "none" || fireworkIntervalMs <= 0) return;
      if (!document.hidden) {
        launchFireworkSalvo();
      }
      scheduleNextFireworks(fireworkIntervalMs);
    }, delayMs);
  }

  function getFireworkCombo(dark) {
    const combos = dark
      ? [
          ["#ffd84d", "#ff4d4d", "#fff6d1", "#ff944d"], // Hoàng kim & Đỏ son
          ["#ff6eb4", "#ff477e", "#ffd966", "#d980ff"], // Đào hồng & Tím lan
          ["#36e2b4", "#4fd8ff", "#ffe066", "#ffffff"], // Ngọc bích & Vàng mai
          ["#ff5757", "#ffbd39", "#ff70a6", "#4ce0b3", "#5cc8ff", "#c77dff"], // Ngũ sắc Giao thừa
          ["#ffca3a", "#ff8c42", "#fff3b0", "#ff595e"] // Hổ phách & Ánh kim
        ]
      : [
          ["#e59a00", "#df2935", "#ff6b35", "#f7b801"], // Hoàng kim & Đỏ son
          ["#e6397b", "#9b5de5", "#f15bb5", "#f79d1e"], // Đào hồng & Tím lan
          ["#00a896", "#0088cc", "#e59a00", "#ff595e"], // Ngọc bích & Vàng mai
          ["#e63946", "#f4a261", "#e76f95", "#2a9d8f", "#3a86ff", "#8338ec"], // Ngũ sắc Giao thừa
          ["#e07a00", "#d62828", "#f77f00", "#fcbf49"] // Hổ phách & Đỏ rực
        ];
    return combos[Math.floor(Math.random() * combos.length)];
  }

  function spawnFireworkRocket(xFrac, style) {
    const w = width || window.innerWidth || 1200;
    const h = height || window.innerHeight || 800;
    const startX = Math.max(90, Math.min(w - 90, w * xFrac + rand(-34, 34)));
    const targetY = Math.max(85, Math.min(h * 0.44, h * rand(0.18, 0.36)));
    const distY = Math.max(160, h - targetY);
    const flightSec = rand(0.72, 0.98);
    const gravity = 290;
    const initialVy = -(distY / flightSec + 0.5 * gravity * flightSec);
    const combo = getFireworkCombo(isDarkMode());

    fireworkRockets.push({
      x: startX,
      y: h + 8,
      vx: rand(-34, 34),
      vy: initialVy,
      gravity,
      targetY,
      style: style || ["peony", "chrysanthemum", "doubleRing", "willow", "palm"][Math.floor(Math.random() * 5)],
      combo,
      mainColor: combo[0],
      trail: [],
      fizzCooldown: 0
    });
  }

  function pushSpark(opts) {
    fireworkSparks.push({
      x: opts.x,
      y: opts.y,
      vx: opts.vx,
      vy: opts.vy,
      drag: opts.drag ?? 0.962,
      gravity: opts.gravity ?? 72,
      color: opts.color,
      colorTo: opts.colorTo || null,
      r: opts.r ?? 3.2,
      life: opts.life ?? 1.6,
      maxLife: opts.life ?? 1.6,
      twinkle: Boolean(opts.twinkle),
      starTip: Boolean(opts.starTip),
      subBurst: Boolean(opts.subBurst),
      subColor: opts.subColor || opts.color,
      trailLen: opts.trailLen ?? 7,
      trail: [{ x: opts.x, y: opts.y }]
    });
  }

  function spawnMiniCrackle(x, y, color) {
    const dark = isDarkMode();
    const core = dark ? "#fff8dc" : "#ffba08";
    const n = 12;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + rand(-0.15, 0.15);
      const sp = rand(48, 96);
      pushSpark({
        x,
        y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        drag: 0.94,
        gravity: 85,
        color: i % 2 === 0 ? color : core,
        r: rand(1.9, 2.8),
        life: rand(0.55, 0.85),
        twinkle: true,
        trailLen: 4
      });
    }
    fireworkHalos.push({
      x,
      y,
      r: 18,
      maxR: 62,
      color,
      life: 0.28,
      maxLife: 0.28
    });
  }

  function explodeRocket(rocket) {
    const { x, y, style, combo } = rocket;
    const dark = isDarkMode();
    const coreColor = dark ? "#fff9e0" : "#ffb703";
    const scaleBoost = Math.max(0.88, Math.min(1.22, (width || 1200) / 1150));

    // Soft glowing radial bloom halo at explosion center
    fireworkHalos.push({
      x,
      y,
      r: 22,
      maxR: 155 * scaleBoost,
      color: combo[0],
      accent: combo[1] || combo[0],
      life: 0.52,
      maxLife: 0.52
    });

    if (style === "doubleRing") {
      // Giant double ring + 5-point star core
      const outerN = 40;
      for (let i = 0; i < outerN; i++) {
        const ang = (i / outerN) * Math.PI * 2 + rand(-0.03, 0.03);
        const speed = rand(215, 250) * scaleBoost;
        pushSpark({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          drag: 0.96,
          gravity: 58,
          color: combo[i % 2 === 0 ? 0 : 1 % combo.length],
          r: rand(3.0, 4.2),
          life: rand(1.45, 1.85),
          twinkle: i % 4 === 0,
          starTip: i % 5 === 0,
          trailLen: 8
        });
      }
      // Tilted inner elliptical ring
      const innerN = 24;
      const tilt = rand(-0.45, 0.45);
      for (let i = 0; i < innerN; i++) {
        const ang = (i / innerN) * Math.PI * 2;
        const rx = Math.cos(ang) * 138 * scaleBoost;
        const ry = Math.sin(ang) * 86 * scaleBoost;
        const vx = rx * Math.cos(tilt) - ry * Math.sin(tilt);
        const vy = rx * Math.sin(tilt) + ry * Math.cos(tilt);
        pushSpark({
          x,
          y,
          vx,
          vy,
          drag: 0.958,
          gravity: 50,
          color: combo[2 % combo.length],
          r: rand(2.4, 3.4),
          life: rand(1.2, 1.55),
          twinkle: true,
          trailLen: 6
        });
      }
      // 5-point star burst at center
      const starPts = 15;
      for (let i = 0; i < starPts; i++) {
        const ang = (i / starPts) * Math.PI * 2 - Math.PI / 2;
        const isTip = i % 3 === 0;
        const speed = (isTip ? 92 : 48) * scaleBoost;
        pushSpark({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          drag: 0.95,
          gravity: 34,
          color: coreColor,
          r: isTip ? 3.2 : 2.2,
          life: rand(0.95, 1.25),
          twinkle: true,
          trailLen: 5
        });
      }
      return;
    }

    if (style === "willow") {
      // Lush cascading golden-amber weeping willow
      const count = 52;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + rand(-0.07, 0.07);
        const speed = rand(115, 255) * scaleBoost;
        pushSpark({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - 24,
          drag: 0.972,
          gravity: 122,
          color: i % 3 === 0 ? coreColor : combo[i % combo.length],
          r: rand(2.6, 3.8),
          life: rand(1.85, 2.45),
          twinkle: true,
          starTip: i % 4 === 0,
          trailLen: 10
        });
      }
      return;
    }

    if (style === "palm") {
      // Bold arching palm fronds with secondary mini-bursts!
      const fronds = 12;
      for (let i = 0; i < fronds; i++) {
        const ang = (i / fronds) * Math.PI * 2 + rand(-0.08, 0.08);
        const speed = rand(185, 240) * scaleBoost;
        const col = combo[i % combo.length];
        pushSpark({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - 18,
          drag: 0.966,
          gravity: 96,
          color: col,
          r: rand(4.0, 5.2),
          life: rand(0.9, 1.15),
          twinkle: false,
          subBurst: i % 2 === 0,
          subColor: combo[(i + 1) % combo.length],
          trailLen: 10
        });
      }
      // Festive scatter filler inside palm
      for (let i = 0; i < 24; i++) {
        const ang = rand(0, Math.PI * 2);
        const speed = rand(60, 145) * scaleBoost;
        pushSpark({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          drag: 0.955,
          gravity: 66,
          color: combo[i % combo.length],
          r: rand(2.2, 3.2),
          life: rand(1.1, 1.5),
          twinkle: true,
          trailLen: 6
        });
      }
      return;
    }

    if (style === "peony") {
      // Giant 2-layer multicolored peony blossom
      const outerN = 48;
      for (let i = 0; i < outerN; i++) {
        const ang = (i / outerN) * Math.PI * 2 + rand(-0.05, 0.05);
        const speed = rand(195, 285) * scaleBoost;
        pushSpark({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          drag: 0.962,
          gravity: 68,
          color: combo[i % combo.length],
          r: rand(3.0, 4.4),
          life: rand(1.45, 1.95),
          twinkle: i % 3 === 0,
          starTip: i % 4 === 0,
          trailLen: 8
        });
      }
      const innerN = 26;
      for (let i = 0; i < innerN; i++) {
        const ang = (i / innerN) * Math.PI * 2 + rand(-0.08, 0.08);
        const speed = rand(95, 155) * scaleBoost;
        pushSpark({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          drag: 0.956,
          gravity: 54,
          color: combo[(i + 1) % combo.length],
          r: rand(2.4, 3.4),
          life: rand(1.15, 1.55),
          twinkle: true,
          trailLen: 6
        });
      }
      return;
    }

    // Grand Rainbow Chrysanthemum (long multi-color shimmering rays)
    const count = 60;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + rand(-0.05, 0.05);
      const speed = rand(135, 280) * scaleBoost;
      pushSpark({
        x,
        y,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        drag: 0.964,
        gravity: 74,
        color: combo[i % combo.length],
        r: rand(2.8, 4.2),
        life: rand(1.5, 2.05),
        twinkle: i % 2 === 0,
        starTip: i % 5 === 0,
        trailLen: 9
      });
    }
  }

  function launchFireworkSalvo() {
    if (!canvas) {
      if (!document.body) return;
      ensureCanvas();
      syncCanvasBounds();
    }
    clearSalvoTimers();
    // Launch first grand shell immediately
    spawnFireworkRocket(0.24, "peony");
    const plan = [
      { delay: 280, x: 0.76, style: "chrysanthemum" },
      { delay: 620, x: 0.50, style: "doubleRing" },
      { delay: 980, x: 0.30, style: "palm" },
      { delay: 1320, x: 0.70, style: "willow" },
      // Synchronized grand finale pair!
      { delay: 1760, x: 0.38, style: "chrysanthemum" },
      { delay: 1840, x: 0.62, style: "peony" }
    ];
    for (const item of plan) {
      const tid = setTimeout(() => {
        if (activeEffect === "none" || document.hidden) return;
        spawnFireworkRocket(item.x, item.style);
      }, item.delay);
      salvoTimers.push(tid);
    }
  }

  function updateAndDrawFireworks(c, dt, dark) {
    c.save();
    if (dark) {
      c.globalCompositeOperation = "lighter";
    }

    // 1. Update & draw soft glowing bloom halos
    for (let i = fireworkHalos.length - 1; i >= 0; i--) {
      const h = fireworkHalos[i];
      h.life -= dt;
      if (h.life <= 0) {
        fireworkHalos.splice(i, 1);
        continue;
      }
      const progress = 1 - h.life / h.maxLife;
      const curR = h.r + (h.maxR - h.r) * (1 - Math.pow(1 - progress, 2));
      const alpha = (1 - progress) * (dark ? 0.34 : 0.22);
      const grad = c.createRadialGradient(h.x, h.y, 0, h.x, h.y, curR);
      grad.addColorStop(0, h.color);
      grad.addColorStop(0.45, h.accent || h.color);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      c.save();
      c.globalAlpha = alpha;
      c.fillStyle = grad;
      c.beginPath();
      c.arc(h.x, h.y, curR, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // 2. Update & draw rising rockets with sparkler fizz
    for (let i = fireworkRockets.length - 1; i >= 0; i--) {
      const r = fireworkRockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 13) r.trail.shift();

      r.vy += r.gravity * dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;

      // Shed tiny golden sparkler fizz behind rising rocket
      r.fizzCooldown -= dt;
      if (r.fizzCooldown <= 0) {
        r.fizzCooldown = 0.04;
        pushSpark({
          x: r.x + rand(-2, 2),
          y: r.y + 4,
          vx: rand(-24, 24),
          vy: rand(20, 55),
          drag: 0.94,
          gravity: 90,
          color: dark ? "#ffe28a" : "#e59a00",
          r: rand(1.3, 2.1),
          life: rand(0.22, 0.36),
          twinkle: false,
          trailLen: 3
        });
      }

      if (r.trail.length > 1) {
        c.save();
        c.lineCap = "round";
        for (let t = 1; t < r.trail.length; t++) {
          const ratio = t / r.trail.length;
          c.strokeStyle = r.mainColor;
          c.globalAlpha = ratio * 0.85;
          c.lineWidth = 1.6 + ratio * 2.8;
          c.beginPath();
          c.moveTo(r.trail[t - 1].x, r.trail[t - 1].y);
          c.lineTo(r.trail[t].x, r.trail[t].y);
          c.stroke();
        }
        // Bright rocket head
        c.globalAlpha = 0.98;
        c.fillStyle = dark ? "#ffffff" : r.mainColor;
        c.beginPath();
        c.arc(r.x, r.y, 3.6, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }

      if (r.vy >= -28 || r.y <= r.targetY) {
        explodeRocket(r);
        fireworkRockets.splice(i, 1);
      }
    }

    // 3. Update & draw multi-segment glowing firework trails & star tips
    for (let i = fireworkSparks.length - 1; i >= 0; i--) {
      const s = fireworkSparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        if (s.subBurst) {
          spawnMiniCrackle(s.x, s.y, s.subColor);
        }
        fireworkSparks.splice(i, 1);
        continue;
      }

      const ratio = Math.max(0, s.life / s.maxLife);
      const damp = Math.pow(s.drag, dt * 60);
      s.vx *= damp;
      s.vy = s.vy * damp + s.gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      s.trail.push({ x: s.x, y: s.y });
      if (s.trail.length > s.trailLen) s.trail.shift();

      const blink = s.twinkle ? 0.52 + 0.48 * Math.sin(s.life * 28) : 1;
      const alphaBase = Math.pow(ratio, 0.72) * (dark ? 0.96 : 0.90) * blink;

      // Tapered luminous comet trail
      if (s.trail.length > 1) {
        c.save();
        c.lineCap = "round";
        for (let t = 1; t < s.trail.length; t++) {
          const segRatio = t / s.trail.length;
          c.strokeStyle = s.color;
          c.globalAlpha = alphaBase * segRatio * 0.85;
          c.lineWidth = Math.max(0.9, s.r * segRatio * (0.45 + ratio * 0.55));
          c.beginPath();
          c.moveTo(s.trail[t - 1].x, s.trail[t - 1].y);
          c.lineTo(s.trail[t].x, s.trail[t].y);
          c.stroke();
        }
        c.restore();
      }

      // Glowing spark head / twinkling 4-point star tip
      if (s.starTip && ratio < 0.72) {
        drawStar4(c, s.x, s.y, s.r * (1.25 + (1 - ratio) * 0.6), s.color, alphaBase);
      } else {
        c.save();
        c.globalAlpha = alphaBase;
        c.fillStyle = dark && ratio > 0.78 ? "#ffffff" : s.color;
        c.beginPath();
        c.arc(s.x, s.y, Math.max(1.1, s.r * 0.62 * (0.4 + ratio * 0.6)), 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    }

    c.restore();
  }

  // === Sakura Hanafubuki (silky wind ribbons + swirling petals + fluttering pastel butterflies) ===
  function clearSakuraTimer() {
    if (sakuraTimer) {
      clearTimeout(sakuraTimer);
      sakuraTimer = null;
    }
  }

  function clearSakuraWaveTimers() {
    for (const id of sakuraWaveTimers) {
      clearTimeout(id);
    }
    sakuraWaveTimers = [];
  }

  function clearSakuraSchedule() {
    clearSakuraTimer();
    clearSakuraWaveTimers();
  }

  function scheduleNextSakura(delayMs) {
    clearSakuraTimer();
    if (!isSakuraTheme || activeEffect === "none" || sakuraIntervalMs <= 0 || prefersReducedMotion()) {
      return;
    }
    sakuraTimer = setTimeout(() => {
      sakuraTimer = null;
      if (!isSakuraTheme || activeEffect === "none" || sakuraIntervalMs <= 0) return;
      if (!document.hidden) {
        launchSakuraBreeze();
      }
      scheduleNextSakura(sakuraIntervalMs);
    }, delayMs);
  }

  function spawnSakuraPetalWave(count, dark) {
    const w = width || window.innerWidth || 1200;
    const h = height || window.innerHeight || 800;
    const shades = dark
      ? ["#f7d6e4", "#f0a9c4", "#e57da8", "#fff0f6", "#f4bdd4"]
      : ["#f7c6da", "#e989ae", "#d96894", "#fce2ec", "#f2a9c6"];
    for (let i = 0; i < count; i++) {
      const yFrac = rand(0.05, 0.82);
      sakuraGustPetals.push({
        x: rand(-90, -10) - i * rand(6, 14),
        y: h * yFrac,
        r: rand(5.5, 11.2),
        vx: rand(195, 315),
        vy: rand(12, 48),
        waveAmp: rand(26, 62),
        waveSpeed: rand(2.2, 4.0),
        phase: rand(0, Math.PI * 2),
        rot: rand(0, Math.PI * 2),
        vRot: rand(-3.6, 3.6),
        tilt: rand(0, Math.PI * 2),
        vTilt: rand(2.4, 4.6),
        color: shades[i % shades.length],
        alpha: rand(0.62, 0.94),
        maxW: w + 120
      });
    }
  }

  function spawnPastelButterflies(count, dark) {
    const h = height || window.innerHeight || 800;
    const combos = dark
      ? [
          { wing: "#f7b5d1", accent: "#fde8f2", body: "#6b475d" }, // Blush pink
          { wing: "#d7b8f7", accent: "#f2e8ff", body: "#5b4875" }, // Soft lavender
          { wing: "#a8e6dc", accent: "#e2faf5", body: "#456e68" }, // Mint aqua
          { wing: "#fce3a6", accent: "#fff6dc", body: "#786240" }  // Butter cream
        ]
      : [
          { wing: "#f29cc0", accent: "#fde4ef", body: "#6d4c5d" },
          { wing: "#c49ce8", accent: "#eee2fb", body: "#5c4973" },
          { wing: "#86d3c8", accent: "#dcf7f3", body: "#416c66" },
          { wing: "#f5cd79", accent: "#fef4d7", body: "#7a613c" }
        ];
    for (let i = 0; i < count; i++) {
      const pal = combos[i % combos.length];
      sakuraButterflies.push({
        x: rand(-140, -30) - i * rand(65, 120),
        baseY: h * rand(0.14, 0.62),
        y: 0,
        vx: rand(105, 165),
        ampY: rand(28, 56),
        freqY: rand(1.4, 2.4),
        phase: rand(0, Math.PI * 2),
        wingPhase: rand(0, Math.PI * 2),
        wingSpeed: rand(11, 15.5),
        size: rand(11, 15.5),
        wing: pal.wing,
        accent: pal.accent,
        body: pal.body,
        alpha: 0.92
      });
    }
  }

  function launchSakuraBreeze() {
    if (!canvas) {
      if (!document.body) return;
      ensureCanvas();
      syncCanvasBounds();
    }
    clearSakuraWaveTimers();
    const h = height || window.innerHeight || 800;
    const dark = isDarkMode();

    // 3 graceful silky wind ribbons gliding diagonally across the screen
    const ribbonSpecs = [
      { yFrac: 0.24, speed: 340, amp: 28, freq: 0.008, width: 2.2, delay: 0 },
      { yFrac: 0.46, speed: 310, amp: 36, freq: 0.007, width: 2.6, delay: 320 },
      { yFrac: 0.66, speed: 360, amp: 24, freq: 0.009, width: 1.9, delay: 680 }
    ];
    for (const spec of ribbonSpecs) {
      const spawnRibbon = () => {
        if (activeEffect === "none" || document.hidden) return;
        sakuraRibbons.push({
          headX: -60,
          baseY: h * spec.yFrac,
          speed: spec.speed,
          amp: spec.amp,
          freq: spec.freq,
          phase: rand(0, Math.PI * 2),
          width: spec.width,
          len: rand(260, 380),
          slope: rand(0.06, 0.13),
          color: dark ? "#f7d6e4" : "#e78fb0",
          alpha: dark ? 0.34 : 0.32
        });
      };
      if (spec.delay === 0) {
        spawnRibbon();
      } else {
        sakuraWaveTimers.push(setTimeout(spawnRibbon, spec.delay));
      }
    }

    // Immediate first wave of petals + fluttering pastel butterflies
    spawnSakuraPetalWave(24, dark);
    spawnPastelButterflies(5, dark);

    // Second wave of swirling petals to sustain the Hanafubuki breeze
    sakuraWaveTimers.push(
      setTimeout(() => {
        if (activeEffect === "none" || document.hidden) return;
        spawnSakuraPetalWave(24, isDarkMode());
      }, 650)
    );
  }

  function drawPastelButterfly(c, b) {
    const flap = 0.26 + 0.74 * Math.abs(Math.sin(b.wingPhase));
    const s = b.size;
    const tilt = Math.atan2(
      Math.cos(b.phase) * b.ampY * b.freqY,
      b.vx
    ) * 0.45;

    c.save();
    c.translate(b.x, b.y);
    c.rotate(tilt);
    c.globalAlpha = b.alpha;

    // Left & right wings (symmetrical 2D stylized butterfly with flapping foreshortening)
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, flap);
      // Upper wing
      c.fillStyle = b.wing;
      c.beginPath();
      c.moveTo(0, -1);
      c.bezierCurveTo(s * 0.55, -s * 1.15, s * 1.35, -s * 0.65, s * 0.92, 0);
      c.bezierCurveTo(s * 0.55, s * 0.2, s * 0.2, s * 0.12, 0, 1);
      c.closePath();
      c.fill();
      // Soft pastel inner highlight spot
      c.fillStyle = b.accent;
      c.globalAlpha = b.alpha * 0.72;
      c.beginPath();
      c.ellipse(s * 0.52, -s * 0.38, s * 0.28, s * 0.18, -0.3, 0, Math.PI * 2);
      c.fill();
      // Lower wing
      c.globalAlpha = b.alpha;
      c.fillStyle = b.wing;
      c.beginPath();
      c.moveTo(0, 1);
      c.bezierCurveTo(s * 0.78, s * 0.15, s * 0.82, s * 0.92, s * 0.22, s * 0.78);
      c.bezierCurveTo(s * 0.04, s * 0.68, 0, s * 0.36, 0, 1);
      c.closePath();
      c.fill();
      c.restore();
    }

    // Slender body & tiny curved antennae
    c.fillStyle = b.body;
    c.beginPath();
    c.ellipse(0, 0, 1.5, s * 0.42, 0, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = b.body;
    c.lineWidth = 0.9;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-0.5, -s * 0.35);
    c.quadraticCurveTo(-s * 0.28, -s * 0.72, -s * 0.42, -s * 0.68);
    c.moveTo(0.5, -s * 0.35);
    c.quadraticCurveTo(s * 0.28, -s * 0.72, s * 0.42, -s * 0.68);
    c.stroke();

    c.restore();
  }

  function updateAndDrawSakuraBreeze(c, dt) {
    // 1. Update & draw silky wind ribbons
    for (let i = sakuraRibbons.length - 1; i >= 0; i--) {
      const rb = sakuraRibbons[i];
      rb.headX += rb.speed * dt;
      const tailX = rb.headX - rb.len;
      if (tailX > width + 80) {
        sakuraRibbons.splice(i, 1);
        continue;
      }

      const steps = 26;
      c.save();
      c.lineCap = "round";
      c.lineJoin = "round";
      for (let s = 1; s <= steps; s++) {
        const t0 = (s - 1) / steps;
        const t1 = s / steps;
        const x0 = tailX + rb.len * t0;
        const x1 = tailX + rb.len * t1;
        const y0 = rb.baseY + x0 * rb.slope + Math.sin(x0 * rb.freq + rb.phase) * rb.amp;
        const y1 = rb.baseY + x1 * rb.slope + Math.sin(x1 * rb.freq + rb.phase) * rb.amp;
        const env = Math.sin(t1 * Math.PI); // fades smoothly at both ends
        c.strokeStyle = rb.color;
        c.globalAlpha = rb.alpha * env;
        c.lineWidth = Math.max(0.8, rb.width * env);
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x1, y1);
        c.stroke();
      }
      c.restore();
    }

    // 2. Update & draw swirling Hanafubuki petals
    for (let i = sakuraGustPetals.length - 1; i >= 0; i--) {
      const p = sakuraGustPetals[i];
      p.phase += p.waveSpeed * dt;
      p.x += p.vx * dt;
      p.y += (p.vy + Math.sin(p.phase) * p.waveAmp) * dt;
      p.rot += p.vRot * dt;
      p.tilt += p.vTilt * dt;

      if (p.x > width + 60 || p.y > height + 50 || p.y < -60) {
        sakuraGustPetals.splice(i, 1);
        continue;
      }

      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      c.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.tilt)));
      c.globalAlpha = p.alpha;
      drawPetal(c, p.r, p.color, true);
      c.restore();
    }

    // 3. Update & draw fluttering pastel butterflies
    for (let i = sakuraButterflies.length - 1; i >= 0; i--) {
      const b = sakuraButterflies[i];
      b.x += b.vx * dt;
      b.phase += b.freqY * dt;
      b.wingPhase += b.wingSpeed * dt;
      b.y = b.baseY + Math.sin(b.phase) * b.ampY + Math.cos(b.phase * 0.5) * 14;

      if (b.x > width + 80) {
        sakuraButterflies.splice(i, 1);
        continue;
      }
      drawPastelButterfly(c, b);
    }
  }

  // === Winter Aurora Borealis & Crystal Snow Flurry ===
  function clearWinterTimer() {
    if (winterTimer) {
      clearTimeout(winterTimer);
      winterTimer = null;
    }
  }

  function clearWinterWaveTimers() {
    for (const id of winterWaveTimers) {
      clearTimeout(id);
    }
    winterWaveTimers = [];
  }

  function clearWinterSchedule() {
    clearWinterTimer();
    clearWinterWaveTimers();
  }

  function scheduleNextWinter(delayMs) {
    clearWinterTimer();
    if (!isWinterTheme || activeEffect === "none" || winterIntervalMs <= 0 || prefersReducedMotion()) {
      return;
    }
    winterTimer = setTimeout(() => {
      winterTimer = null;
      if (!isWinterTheme || activeEffect === "none" || winterIntervalMs <= 0) return;
      if (!document.hidden) {
        launchWinterAurora();
      }
      scheduleNextWinter(winterIntervalMs);
    }, delayMs);
  }

  function spawnCrystalFlakeWave(count) {
    const w = width || window.innerWidth || 1200;
    const h = height || window.innerHeight || 800;
    for (let i = 0; i < count; i++) {
      const fromLeft = Math.random() < 0.4;
      winterCrystals.push({
        x: fromLeft ? rand(-50, -10) : rand(0, w),
        y: fromLeft ? rand(0, h * 0.65) : rand(-60, -10),
        r: rand(7.5, 14.5),
        vx: rand(62, 135),
        vy: rand(42, 86),
        swayAmp: rand(12, 26),
        swaySpeed: rand(1.1, 2.2),
        phase: rand(0, Math.PI * 2),
        rot: rand(0, Math.PI * 2),
        vRot: rand(-1.2, 1.2),
        shimmerPhase: rand(0, Math.PI * 2),
        alpha: rand(0.55, 0.90)
      });
    }
  }

  function launchWinterAurora() {
    if (!canvas) {
      if (!document.body) return;
      ensureCanvas();
      syncCanvasBounds();
    }
    clearWinterWaveTimers();

    // Silky 6.8-second Northern Lights curtain across top of viewport
    winterAurora = {
      age: 0,
      duration: 6.8,
      phase: rand(0, Math.PI * 2),
      bands: [
        { yFrac: 0.08, heightFrac: 0.19, freq: 0.0042, speed: 0.95, amp: 26, shift: 0 },
        { yFrac: 0.13, heightFrac: 0.18, freq: 0.0056, speed: -0.78, amp: 22, shift: 2.1 },
        { yFrac: 0.06, heightFrac: 0.16, freq: 0.0035, speed: 0.62, amp: 30, shift: 4.3 }
      ]
    };

    // Immediate wave of intricate 6-pointed crystal snowflakes + second wave
    spawnCrystalFlakeWave(20);
    winterWaveTimers.push(
      setTimeout(() => {
        if (activeEffect === "none" || document.hidden) return;
        spawnCrystalFlakeWave(18);
      }, 950)
    );
  }

  function drawCrystalSnowflake(c, r, color) {
    c.strokeStyle = color;
    c.lineWidth = 1.25;
    c.lineCap = "round";
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      // Main spoke
      c.moveTo(0, 0);
      c.lineTo(cos * r, sin * r);
      // Delicate V-branches at 62% along each arm
      const bx = cos * r * 0.62;
      const by = sin * r * 0.62;
      const bLen = r * 0.30;
      c.moveTo(bx, by);
      c.lineTo(bx + Math.cos(ang - 0.68) * bLen, by + Math.sin(ang - 0.68) * bLen);
      c.moveTo(bx, by);
      c.lineTo(bx + Math.cos(ang + 0.68) * bLen, by + Math.sin(ang + 0.68) * bLen);
    }
    c.stroke();
    c.fillStyle = color;
    c.beginPath();
    c.arc(0, 0, r * 0.14, 0, Math.PI * 2);
    c.fill();
  }

  function updateAndDrawWinterAurora(c, dt, dark) {
    // 1. Update & draw shimmering Aurora Borealis curtain
    if (winterAurora) {
      winterAurora.age += dt;
      winterAurora.phase += dt;
      if (winterAurora.age >= winterAurora.duration) {
        winterAurora = null;
      } else {
        const t = winterAurora.age / winterAurora.duration;
        // Smooth ease-in (18%), sustain, ease-out (25%)
        const env =
          t < 0.18 ? t / 0.18 : t > 0.75 ? Math.max(0, (1 - t) / 0.25) : 1;
        const peakAlpha = dark ? 0.32 : 0.22;
        const bandColors = dark
          ? [
              ["rgba(74, 222, 196, 0.9)", "rgba(92, 178, 240, 0.45)"],
              ["rgba(96, 175, 245, 0.85)", "rgba(154, 134, 242, 0.42)"],
              ["rgba(148, 132, 238, 0.75)", "rgba(74, 222, 196, 0.35)"]
            ]
          : [
              ["rgba(56, 189, 174, 0.72)", "rgba(92, 165, 224, 0.36)"],
              ["rgba(84, 156, 218, 0.68)", "rgba(142, 132, 218, 0.32)"],
              ["rgba(136, 128, 212, 0.58)", "rgba(64, 186, 174, 0.28)"]
            ];

        c.save();
        if (dark) c.globalCompositeOperation = "lighter";

        const steps = 36;
        const stepW = width / steps;

        winterAurora.bands.forEach((band, idx) => {
          const baseY = height * band.yFrac;
          const curtainH = height * band.heightFrac;
          const cols = bandColors[idx % bandColors.length];

          const grad = c.createLinearGradient(0, baseY - 24, 0, baseY + curtainH);
          grad.addColorStop(0, "rgba(0,0,0,0)");
          grad.addColorStop(0.32, cols[0]);
          grad.addColorStop(0.72, cols[1]);
          grad.addColorStop(1, "rgba(0,0,0,0)");

          c.fillStyle = grad;
          c.globalAlpha = env * peakAlpha * (0.75 + 0.25 * Math.sin(winterAurora.phase * 1.4 + band.shift));

          c.beginPath();
          // Upper wave edge
          for (let s = 0; s <= steps; s++) {
            const x = s * stepW;
            const y =
              baseY +
              Math.sin(x * band.freq + winterAurora.phase * band.speed + band.shift) * band.amp +
              Math.cos(x * band.freq * 0.55 - winterAurora.phase * 0.6) * (band.amp * 0.45);
            if (s === 0) c.moveTo(x, y);
            else c.lineTo(x, y);
          }
          // Lower wave edge
          for (let s = steps; s >= 0; s--) {
            const x = s * stepW;
            const y =
              baseY +
              curtainH +
              Math.sin(x * band.freq + winterAurora.phase * band.speed + band.shift + 0.8) * (band.amp * 0.7);
            c.lineTo(x, y);
          }
          c.closePath();
          c.fill();
        });

        c.restore();
      }
    }

    // 2. Update & draw sparkling 6-pointed crystal snowflakes
    const flakeColor = dark ? "#dff2ff" : "#4f89b8";
    const glintColor = dark ? "#ffffff" : "#8bc0e8";
    for (let i = winterCrystals.length - 1; i >= 0; i--) {
      const f = winterCrystals[i];
      f.phase += f.swaySpeed * dt;
      f.shimmerPhase += 4.2 * dt;
      f.x += (f.vx + Math.sin(f.phase) * f.swayAmp) * dt;
      f.y += f.vy * dt;
      f.rot += f.vRot * dt;

      if (f.x > width + 40 || f.y > height + 40) {
        winterCrystals.splice(i, 1);
        continue;
      }

      const shimmer = 0.62 + 0.38 * Math.sin(f.shimmerPhase);
      c.save();
      c.translate(f.x, f.y);
      c.rotate(f.rot);
      c.globalAlpha = f.alpha * shimmer;
      drawCrystalSnowflake(c, f.r, shimmer > 0.88 ? glintColor : flakeColor);
      c.restore();
    }
  }

  // === Autumn Leaf Gust & Migrating Birds ===
  function clearAutumnTimer() {
    if (autumnTimer) {
      clearTimeout(autumnTimer);
      autumnTimer = null;
    }
  }

  function clearAutumnWaveTimers() {
    for (const id of autumnWaveTimers) {
      clearTimeout(id);
    }
    autumnWaveTimers = [];
  }

  function clearAutumnSchedule() {
    clearAutumnTimer();
    clearAutumnWaveTimers();
  }

  function scheduleNextAutumn(delayMs) {
    clearAutumnTimer();
    if (!isAutumnTheme || activeEffect === "none" || autumnIntervalMs <= 0 || prefersReducedMotion()) {
      return;
    }
    autumnTimer = setTimeout(() => {
      autumnTimer = null;
      if (!isAutumnTheme || activeEffect === "none" || autumnIntervalMs <= 0) return;
      if (!document.hidden) {
        launchAutumnGust();
      }
      scheduleNextAutumn(autumnIntervalMs);
    }, delayMs);
  }

  function spawnAutumnLeafWave(count, dark) {
    const h = height || window.innerHeight || 800;
    const colors = dark
      ? ["#e6874a", "#ebb852", "#d46442", "#f2cb72", "#c85b3b"]
      : ["#d66d34", "#e0a02c", "#bd5032", "#e8b648", "#c9663a"];
    for (let i = 0; i < count; i++) {
      autumnGustLeaves.push({
        kind: i % 2 === 0 ? "maple" : "ginkgo",
        x: rand(-90, -10) - i * rand(6, 15),
        y: h * rand(0.06, 0.82),
        r: rand(8, 14),
        vx: rand(185, 295),
        vy: rand(16, 52),
        waveAmp: rand(26, 60),
        waveSpeed: rand(2.0, 3.6),
        phase: rand(0, Math.PI * 2),
        rot: rand(0, Math.PI * 2),
        vRot: rand(-3.4, 3.4),
        tilt: rand(0, Math.PI * 2),
        vTilt: rand(2.0, 3.8),
        color: colors[i % colors.length],
        alpha: rand(0.65, 0.92)
      });
    }
  }

  function spawnMigratingBirds(dark) {
    const h = height || window.innerHeight || 800;
    const leadY = h * rand(0.14, 0.26);
    const speed = rand(125, 160);
    const color = dark ? "#e8c68e" : "#7c5a46";
    // V-formation of 6 graceful 2D birds
    const offsets = [
      { dx: 0, dy: 0, s: 1.08 },
      { dx: -26, dy: -16, s: 0.98 },
      { dx: -28, dy: 16, s: 0.96 },
      { dx: -54, dy: -31, s: 0.88 },
      { dx: -58, dy: 30, s: 0.86 },
      { dx: -84, dy: -44, s: 0.78 }
    ];
    for (let i = 0; i < offsets.length; i++) {
      const o = offsets[i];
      autumnBirds.push({
        x: -60 + o.dx,
        baseY: leadY + o.dy,
        y: leadY + o.dy,
        vx: speed,
        size: 11 * o.s,
        flapPhase: i * 0.65,
        flapSpeed: rand(6.2, 7.6),
        bobPhase: i * 0.5,
        color,
        alpha: 0.78
      });
    }
  }

  function launchAutumnGust() {
    if (!canvas) {
      if (!document.body) return;
      ensureCanvas();
      syncCanvasBounds();
    }
    clearAutumnWaveTimers();
    const h = height || window.innerHeight || 800;
    const dark = isDarkMode();

    const ribbonSpecs = [
      { yFrac: 0.28, speed: 330, amp: 28, freq: 0.008, width: 2.3, delay: 0 },
      { yFrac: 0.52, speed: 300, amp: 34, freq: 0.007, width: 2.5, delay: 340 },
      { yFrac: 0.70, speed: 350, amp: 24, freq: 0.009, width: 1.9, delay: 700 }
    ];
    for (const spec of ribbonSpecs) {
      const spawn = () => {
        if (activeEffect === "none" || document.hidden) return;
        autumnRibbons.push({
          headX: -60,
          baseY: h * spec.yFrac,
          speed: spec.speed,
          amp: spec.amp,
          freq: spec.freq,
          phase: rand(0, Math.PI * 2),
          width: spec.width,
          len: rand(260, 380),
          slope: rand(0.05, 0.12),
          color: dark ? "#ebb852" : "#d68c34",
          alpha: dark ? 0.30 : 0.28
        });
      };
      if (spec.delay === 0) spawn();
      else autumnWaveTimers.push(setTimeout(spawn, spec.delay));
    }

    spawnAutumnLeafWave(22, dark);
    spawnMigratingBirds(dark);

    autumnWaveTimers.push(
      setTimeout(() => {
        if (activeEffect === "none" || document.hidden) return;
        spawnAutumnLeafWave(22, isDarkMode());
      }, 680)
    );
  }

  function drawMigratingBird(c, b) {
    const wingLift = Math.sin(b.flapPhase) * b.size * 0.62;
    const s = b.size;
    c.save();
    c.translate(b.x, b.y);
    c.globalAlpha = b.alpha;
    c.strokeStyle = b.color;
    c.lineWidth = Math.max(1.6, s * 0.19);
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(-s, -wingLift);
    c.quadraticCurveTo(-s * 0.42, -wingLift * 0.85 - s * 0.22, 0, 0);
    c.quadraticCurveTo(s * 0.42, -wingLift * 0.85 - s * 0.22, s, -wingLift);
    c.stroke();
    c.restore();
  }

  function updateAndDrawAutumnGust(c, dt) {
    // 1. Golden autumn wind ribbons
    for (let i = autumnRibbons.length - 1; i >= 0; i--) {
      const rb = autumnRibbons[i];
      rb.headX += rb.speed * dt;
      const tailX = rb.headX - rb.len;
      if (tailX > width + 80) {
        autumnRibbons.splice(i, 1);
        continue;
      }
      const steps = 26;
      c.save();
      c.lineCap = "round";
      c.lineJoin = "round";
      for (let s = 1; s <= steps; s++) {
        const t0 = (s - 1) / steps;
        const t1 = s / steps;
        const x0 = tailX + rb.len * t0;
        const x1 = tailX + rb.len * t1;
        const y0 = rb.baseY + x0 * rb.slope + Math.sin(x0 * rb.freq + rb.phase) * rb.amp;
        const y1 = rb.baseY + x1 * rb.slope + Math.sin(x1 * rb.freq + rb.phase) * rb.amp;
        const env = Math.sin(t1 * Math.PI);
        c.strokeStyle = rb.color;
        c.globalAlpha = rb.alpha * env;
        c.lineWidth = Math.max(0.8, rb.width * env);
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x1, y1);
        c.stroke();
      }
      c.restore();
    }

    // 2. Swirling maple & ginkgo leaves
    for (let i = autumnGustLeaves.length - 1; i >= 0; i--) {
      const l = autumnGustLeaves[i];
      l.phase += l.waveSpeed * dt;
      l.x += l.vx * dt;
      l.y += (l.vy + Math.sin(l.phase) * l.waveAmp) * dt;
      l.rot += l.vRot * dt;
      l.tilt += l.vTilt * dt;

      if (l.x > width + 60 || l.y > height + 50 || l.y < -60) {
        autumnGustLeaves.splice(i, 1);
        continue;
      }

      c.save();
      c.translate(l.x, l.y);
      c.rotate(l.rot);
      c.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(l.tilt)));
      c.globalAlpha = l.alpha;
      drawAutumnLeaf(c, l.kind, l.r, l.color);
      c.restore();
    }

    // 3. Peaceful V-formation migrating birds
    for (let i = autumnBirds.length - 1; i >= 0; i--) {
      const b = autumnBirds[i];
      b.x += b.vx * dt;
      b.flapPhase += b.flapSpeed * dt;
      b.bobPhase += 1.8 * dt;
      b.y = b.baseY + Math.sin(b.bobPhase) * 6;

      if (b.x > width + 80) {
        autumnBirds.splice(i, 1);
        continue;
      }
      drawMigratingBird(c, b);
    }
  }

  function tick(ts) {
    if (activeEffect === "none") return;
    rafId = requestAnimationFrame(tick);

    if (document.hidden || !ctx || !canvas) {
      lastTime = ts;
      return;
    }

    const dt = lastTime ? Math.min(0.05, (ts - lastTime) / 1000) : 0.016;
    lastTime = ts;

    ctx.clearRect(0, 0, width, height);
    const dark = isDarkMode();

    // Draw twinkling festive stars & snow sparkles for Christmas
    if (stars.length > 0) {
      const starPalette = dark
        ? ["#eef6fc", "#f4c868", "#df5a55"]
        : ["#72a6d1", "#e5a93b", "#d64541"];
      for (let idx = 0; idx < stars.length; idx++) {
        const s = stars[idx];
        s.phase += s.speed * dt;
        const a = 0.16 + 0.48 * (0.5 + 0.5 * Math.sin(s.phase));
        drawStar4(ctx, s.x, s.y, s.r, starPalette[idx % starPalette.length], a);
      }
    }

    const snowColor = dark ? "#e8f3fc" : "#78a9d6";
    const peachColor = dark ? "#f4a7ba" : "#e57f97";
    const maiColor = dark ? "#f7cf68" : "#e5a92e";
    const sakuraColor = dark ? "#f0a9c4" : "#e68bad";
    const autumnColors = dark
      ? ["#df834d", "#e3ad52", "#c96242"]
      : ["#d67740", "#dfa23b", "#bc5939"];

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.phase += p.swaySpeed * dt;
      p.y += p.vy * dt;
      p.x += (p.vx + Math.sin(p.phase) * p.swayAmp) * dt;
      p.rot += p.vRot * dt;
      if (p.vTilt) p.tilt += p.vTilt * dt;

      if (p.y > height + 24 || p.x < -40 || p.x > width + 40) {
        particles[i] = createParticle(activeEffect, true);
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.vTilt) {
        ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(p.tilt)));
      }
      ctx.globalAlpha = p.alpha;

      if (p.kind === "dot") {
        ctx.fillStyle = snowColor;
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === "flake") {
        drawSnowflake(ctx, p.r, snowColor);
      } else if (p.kind === "spark") {
        ctx.fillStyle = maiColor;
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === "peach") {
        drawPetal(ctx, p.r, peachColor, true);
      } else if (p.kind === "mai") {
        drawPetal(ctx, p.r, maiColor, false);
      } else if (p.kind === "sakura") {
        drawPetal(ctx, p.r, sakuraColor, true);
      } else if (p.kind === "maple" || p.kind === "ginkgo") {
        drawAutumnLeaf(ctx, p.kind, p.r, autumnColors[p.variant % autumnColors.length]);
      }

      ctx.restore();
    }

    if (santaRun || fallingGifts.length > 0 || sleighTrails.length > 0) {
      updateAndDrawSanta(ctx, dt, dark);
    }
    if (fireworkRockets.length > 0 || fireworkSparks.length > 0 || fireworkHalos.length > 0) {
      updateAndDrawFireworks(ctx, dt, dark);
    }
    if (sakuraRibbons.length > 0 || sakuraGustPetals.length > 0 || sakuraButterflies.length > 0) {
      updateAndDrawSakuraBreeze(ctx, dt);
    }
    if (winterAurora || winterCrystals.length > 0) {
      updateAndDrawWinterAurora(ctx, dt, dark);
    }
    if (autumnRibbons.length > 0 || autumnGustLeaves.length > 0 || autumnBirds.length > 0) {
      updateAndDrawAutumnGust(ctx, dt);
    }
  }

  function stop() {
    activeEffect = "none";
    isChristmasTheme = false;
    isTetTheme = false;
    isSakuraTheme = false;
    isWinterTheme = false;
    isAutumnTheme = false;
    clearSantaSchedule();
    clearFireworkSchedule();
    clearSakuraSchedule();
    clearWinterSchedule();
    clearAutumnSchedule();
    santaRun = null;
    fallingGifts = [];
    sleighTrails = [];
    fireworkRockets = [];
    fireworkSparks = [];
    fireworkHalos = [];
    sakuraRibbons = [];
    sakuraGustPetals = [];
    sakuraButterflies = [];
    winterAurora = null;
    winterCrystals = [];
    autumnRibbons = [];
    autumnGustLeaves = [];
    autumnBirds = [];
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (scopeInterval) {
      clearInterval(scopeInterval);
      scopeInterval = null;
    }
    if (canvas) {
      canvas.remove();
      canvas = null;
      ctx = null;
    }
    width = 0;
    height = 0;
    particles = [];
    stars = [];
  }

  function apply(config) {
    const { mergeConfig, resolveActiveEffectType } = globalScope.SocchatBgCustomizer;
    const cfg = mergeConfig(config);
    const nextEffect = prefersReducedMotion() ? "none" : resolveActiveEffectType(cfg);
    const nextDensity = cfg.effect.density;
    const nextScope = cfg.effect.scope;
    const nextIsChristmas = cfg.enabled && (cfg.activeThemeId === "christmas" || nextEffect === "christmas");
    const nextIsTet = cfg.enabled && (cfg.activeThemeId === "tet" || nextEffect === "tet");
    const nextIsSakura = cfg.enabled && (cfg.activeThemeId === "sakura" || nextEffect === "sakura");
    const nextIsWinter = cfg.enabled && (cfg.activeThemeId === "winter" || nextEffect === "snow");
    const nextIsAutumn = cfg.enabled && (cfg.activeThemeId === "autumn" || nextEffect === "autumn");
    const nextSantaIntervalMs = Math.max(0, Number(cfg.effect.santaIntervalMinutes) || 0) * 60 * 1000;
    const nextFireworkIntervalMs = Math.max(0, Number(cfg.effect.fireworkIntervalMinutes) || 0) * 60 * 1000;
    const nextSakuraIntervalMs = Math.max(0, Number(cfg.effect.sakuraIntervalMinutes) || 0) * 60 * 1000;
    const nextWinterIntervalMs = Math.max(0, Number(cfg.effect.winterIntervalMinutes) || 0) * 60 * 1000;
    const nextAutumnIntervalMs = Math.max(0, Number(cfg.effect.autumnIntervalMinutes) || 0) * 60 * 1000;

    if (nextEffect === "none") {
      stop();
      return;
    }

    const wasChristmas = isChristmasTheme;
    const wasTet = isTetTheme;
    const wasSakura = isSakuraTheme;
    const wasWinter = isWinterTheme;
    const wasAutumn = isAutumnTheme;
    const santaIntervalChanged = nextSantaIntervalMs !== santaIntervalMs;
    const fireworkIntervalChanged = nextFireworkIntervalMs !== fireworkIntervalMs;
    const sakuraIntervalChanged = nextSakuraIntervalMs !== sakuraIntervalMs;
    const winterIntervalChanged = nextWinterIntervalMs !== winterIntervalMs;
    const autumnIntervalChanged = nextAutumnIntervalMs !== autumnIntervalMs;
    const needsRestart =
      nextEffect !== activeEffect ||
      nextDensity !== activeDensity ||
      nextScope !== activeScope ||
      !canvas;

    activeEffect = nextEffect;
    activeDensity = nextDensity;
    activeScope = nextScope;
    isChristmasTheme = nextIsChristmas;
    isTetTheme = nextIsTet;
    isSakuraTheme = nextIsSakura;
    isWinterTheme = nextIsWinter;
    isAutumnTheme = nextIsAutumn;
    santaIntervalMs = nextSantaIntervalMs;
    fireworkIntervalMs = nextFireworkIntervalMs;
    sakuraIntervalMs = nextSakuraIntervalMs;
    winterIntervalMs = nextWinterIntervalMs;
    autumnIntervalMs = nextAutumnIntervalMs;

    if (!document.body) return;
    ensureCanvas();
    syncCanvasBounds();

    if (needsRestart) {
      populateParticles();
    }

    if (isChristmasTheme && santaIntervalMs > 0) {
      if (!wasChristmas) {
        scheduleNextSanta(SANTA_INITIAL_DELAY_MS);
      } else if (santaIntervalChanged) {
        scheduleNextSanta(santaIntervalMs);
      }
    } else if (!isChristmasTheme) {
      clearSantaSchedule();
      santaRun = null;
      fallingGifts = [];
      sleighTrails = [];
    } else {
      clearSantaSchedule();
    }

    if (isTetTheme && fireworkIntervalMs > 0) {
      if (!wasTet) {
        scheduleNextFireworks(FIREWORK_INITIAL_DELAY_MS);
      } else if (fireworkIntervalChanged) {
        scheduleNextFireworks(fireworkIntervalMs);
      }
    } else if (!isTetTheme) {
      clearFireworkSchedule();
      fireworkRockets = [];
      fireworkSparks = [];
      fireworkHalos = [];
    } else {
      clearFireworkTimer();
    }

    if (isSakuraTheme && sakuraIntervalMs > 0) {
      if (!wasSakura) {
        scheduleNextSakura(SAKURA_INITIAL_DELAY_MS);
      } else if (sakuraIntervalChanged) {
        scheduleNextSakura(sakuraIntervalMs);
      }
    } else if (!isSakuraTheme) {
      clearSakuraSchedule();
      sakuraRibbons = [];
      sakuraGustPetals = [];
      sakuraButterflies = [];
    } else {
      clearSakuraTimer();
    }

    if (isWinterTheme && winterIntervalMs > 0) {
      if (!wasWinter) {
        scheduleNextWinter(WINTER_INITIAL_DELAY_MS);
      } else if (winterIntervalChanged) {
        scheduleNextWinter(winterIntervalMs);
      }
    } else if (!isWinterTheme) {
      clearWinterSchedule();
      winterAurora = null;
      winterCrystals = [];
    } else {
      clearWinterTimer();
    }

    if (isAutumnTheme && autumnIntervalMs > 0) {
      if (!wasAutumn) {
        scheduleNextAutumn(AUTUMN_INITIAL_DELAY_MS);
      } else if (autumnIntervalChanged) {
        scheduleNextAutumn(autumnIntervalMs);
      }
    } else if (!isAutumnTheme) {
      clearAutumnSchedule();
      autumnRibbons = [];
      autumnGustLeaves = [];
      autumnBirds = [];
    } else {
      clearAutumnTimer();
    }

    if (!scopeInterval) {
      scopeInterval = setInterval(() => {
        if (activeEffect !== "none") syncCanvasBounds();
      }, 450);
    }

    if (!rafId) {
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  function triggerSantaNow() {
    if (prefersReducedMotion()) return;
    if (activeEffect === "none") return;
    if (!document.body) return;
    ensureCanvas();
    syncCanvasBounds();
    startSantaFlyby();
    if (isChristmasTheme && santaIntervalMs > 0) {
      scheduleNextSanta(santaIntervalMs);
    }
  }

  function triggerFireworksNow() {
    if (prefersReducedMotion()) return;
    if (activeEffect === "none") return;
    if (!document.body) return;
    ensureCanvas();
    syncCanvasBounds();
    launchFireworkSalvo();
    if (isTetTheme && fireworkIntervalMs > 0) {
      scheduleNextFireworks(fireworkIntervalMs);
    }
  }

  function triggerSakuraBreezeNow() {
    if (prefersReducedMotion()) return;
    if (activeEffect === "none") return;
    if (!document.body) return;
    ensureCanvas();
    syncCanvasBounds();
    launchSakuraBreeze();
    if (isSakuraTheme && sakuraIntervalMs > 0) {
      scheduleNextSakura(sakuraIntervalMs);
    }
  }

  function triggerWinterAuroraNow() {
    if (prefersReducedMotion()) return;
    if (activeEffect === "none") return;
    if (!document.body) return;
    ensureCanvas();
    syncCanvasBounds();
    launchWinterAurora();
    if (isWinterTheme && winterIntervalMs > 0) {
      scheduleNextWinter(winterIntervalMs);
    }
  }

  function triggerAutumnGustNow() {
    if (prefersReducedMotion()) return;
    if (activeEffect === "none") return;
    if (!document.body) return;
    ensureCanvas();
    syncCanvasBounds();
    launchAutumnGust();
    if (isAutumnTheme && autumnIntervalMs > 0) {
      scheduleNextAutumn(autumnIntervalMs);
    }
  }

  window.addEventListener("resize", () => {
    if (activeEffect !== "none") {
      syncCanvasBounds();
    }
  });

  globalScope.SocchatThemeEffects = {
    apply,
    stop,
    triggerSantaNow,
    triggerFireworksNow,
    triggerSakuraBreezeNow,
    triggerWinterAuroraNow,
    triggerAutumnGustNow
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
